package com.example.learning.services;

import com.example.learning.dto.*;
import com.example.learning.entities.Enrollment;
import com.example.learning.entities.PaymentProof;
import com.example.learning.repositories.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PaymentReportService {
    private final PaymentProofRepository proofRepo;
    private final EnrollmentRepository enrollmentRepo;

    public List<PaymentReportRowDto> monthReport(PaymentReportFilter f) {
        Objects.requireNonNull(f.getYear(), "year is required");
        Objects.requireNonNull(f.getMonth(), "month is required");

        // 1) Scope enrollments (active only if you have such a field; fallback: all)
        // Replace with your query if you have active flag:
        List<Enrollment> enrollments = (f.getCourseId() == null && f.getTeacherId() == null)
                ? enrollmentRepo.findAll()
                : enrollmentRepo.findAll().stream().filter(e ->
                (f.getCourseId() == null || e.getCourse().getId().equals(f.getCourseId())) &&
                        (f.getTeacherId() == null || (e.getCourse().getTeacher() != null &&
                                e.getCourse().getTeacher().getId().equals(f.getTeacherId())))
        ).toList();

        // 2) Preload approved payments for the period
//        List<PaymentProof> paid = proofRepo.findApprovedForPeriod(f.getYear(), f.getMonth());
//        Map<Long, PaymentProof> paidByEnrollment = paid.stream()
//                .collect(Collectors.toMap(p -> p.getEnrollment().getId(), p -> p, (a, b) -> a));

        // 3) Build rows
        List<PaymentReportRowDto> rows = new ArrayList<>();
        for (Enrollment e : enrollments) {
//            PaymentProof p = paidByEnrollment.get(e.getId());
//            boolean isPaid = p != null && (f.getCourseId()==null || e.getCourse().getId().equals(f.getCourseId()));
//            if (Boolean.TRUE.equals(f.getOnlyUnpaid()) && isPaid) continue;
//
//            rows.add(PaymentReportRowDto.builder()
//                    .enrollmentId(e.getId())
//                    .userId(e.getStudent().getId())
//                    .studentName(e.getStudent().getName())
//                    .courseId(e.getCourse().getId())
//                    .courseTitle(e.getCourse().getSubject().getName())
//                    .year(f.getYear())
//                    .month(f.getMonth())
//                    .amount(isPaid ? p.getAmount() : 0.0)
//                    .status(isPaid ? "PAID" : "UNPAID")
//                    .teacherName(e.getCourse().getTeacher() != null ?
//                            e.getCourse().getTeacher().getName(): null)
//                    .build());

            double monthlyFee = Optional.ofNullable(e.getCourse().getMonthlyFee()).orElse(0.0);
            Double paidThisPeriod = proofRepo.sumApprovedForEnrollmentAndPeriod(
                    e.getId(), f.getYear(), f.getMonth());
            double paid = Optional.ofNullable(paidThisPeriod).orElse(0.0);

            String status;
            if (monthlyFee <= 0) {
                status = paid > 0 ? "PAID" : "UNPAID"; // or treat as N/A if you prefer
            } else if (paid >= monthlyFee) {
                status = "PAID";
            } else if (paid > 0) {
                status = "PARTIAL";
            } else {
                status = "UNPAID";
            }

// Build row (add amountDue if you want)
            rows.add(PaymentReportRowDto.builder()
                    .enrollmentId(e.getId())
                    .userId(e.getStudent().getId())
                    .studentName(e.getStudent().getName())
                    .courseId(e.getCourse().getId())
                    .courseTitle(e.getCourse().getSubject().getName())
                    .year(f.getYear())
                    .month(f.getMonth())
                    .amount(paid)                 // <-- total paid in that month
                    .status(status)               // PAID | PARTIAL | UNPAID
                    .teacherName(e.getCourse().getTeacher() != null ? e.getCourse().getTeacher().getName() : null)
                    .build());
        }

        rows.sort(Comparator
                .comparing(PaymentReportRowDto::getStatus).reversed()
                .thenComparing(PaymentReportRowDto::getCourseTitle, Comparator.nullsLast(String::compareTo))
                .thenComparing(PaymentReportRowDto::getStudentName, Comparator.nullsLast(String::compareTo)));
        return rows;
    }
}
