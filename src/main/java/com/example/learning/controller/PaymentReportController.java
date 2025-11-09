package com.example.learning.controller;

import com.example.learning.dto.*;
import com.example.learning.entities.User;
import com.example.learning.repositories.UserRepository;
import com.example.learning.services.PaymentReportService;
import com.example.learning.security.AuthUtil; // or your existing util
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.io.PrintWriter;
import java.util.List;

@RestController
@RequestMapping("/api/reports/payments")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
@RequiredArgsConstructor
public class PaymentReportController {

    private final PaymentReportService service;
    private final UserRepository userRepo;

    private void checkAccess(User me, Long teacherId) {
        if (me.getRole().name().equals("ADMIN")) return;
        if (me.getRole().name().equals("TEACHER")) {
            if (teacherId != null && !teacherId.equals(me.getId())) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not your scope");
            }
            return;
        }
        throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only ADMIN/TEACHER");
    }

    @GetMapping
    public List<PaymentReportRowDto> monthWise(
            @RequestParam Integer year,
            @RequestParam Integer month,
            @RequestParam(required = false) Long courseId,
            @RequestParam(required = false) Long teacherId,
            @RequestParam(required = false, defaultValue = "false") boolean onlyUnpaid,
            HttpSession session
    ) {
        User me = AuthUtil.currentUser(userRepo);
        checkAccess(me, teacherId);

        PaymentReportFilter f = PaymentReportFilter.builder()
                .year(year).month(month)
                .courseId(courseId)
                .teacherId(me.getRole().name().equals("ADMIN") ? teacherId : me.getId())
                .onlyUnpaid(onlyUnpaid)
                .build();

        return service.monthReport(f);
    }

    @GetMapping(value = "/export", produces = "text/csv")
    public void exportCsv(
            @RequestParam Integer year,
            @RequestParam Integer month,
            @RequestParam(required = false) Long courseId,
            @RequestParam(required = false) Long teacherId,
            @RequestParam(required = false, defaultValue = "false") boolean onlyUnpaid,
            HttpServletResponse resp,
            HttpSession session
    ) throws IOException {
        User me = AuthUtil.currentUser(userRepo);
        checkAccess(me, teacherId);

        PaymentReportFilter f = PaymentReportFilter.builder()
                .year(year).month(month)
                .courseId(courseId)
                .teacherId(me.getRole().name().equals("ADMIN") ? teacherId : me.getId())
                .onlyUnpaid(onlyUnpaid)
                .build();

        List<PaymentReportRowDto> rows = service.monthReport(f);

        resp.setHeader("Content-Disposition", "attachment; filename=\"payments-" + year + "-" + String.format("%02d", month) + ".csv\"");
        try (PrintWriter w = resp.getWriter()) {
            w.println("Enrollment ID,Student,Course,Teacher,Year,Month,Amount,Status");
            for (var r : rows) {
                w.printf("%d,%s,%s,%s,%d,%d,%.2f,%s%n",
                        r.getEnrollmentId(),
                        csv(r.getStudentName()),
                        csv(r.getCourseTitle()),
                        csv(r.getTeacherName()),
                        r.getYear(), r.getMonth(),
                        r.getAmount(),
                        r.getStatus()
                );
            }
        }
    }

    private static String csv(String s) {
        if (s == null) return "";
        String q = s.replace("\"","\"\"");
        return "\"" + q + "\"";
    }
}
