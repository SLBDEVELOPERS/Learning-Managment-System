package com.example.learning.controller;

import com.example.learning.dto.AttendanceDto;
//import com.example.learning.entities.enums.AttendanceStatus;
import com.example.learning.dto.SessionDto;
import com.example.learning.dto.enums.AttendanceStatus;
import com.example.learning.dto.enums.Role;
import com.example.learning.entities.Course;
import com.example.learning.entities.User;
import com.example.learning.repositories.CourseRepository;
import com.example.learning.repositories.UserRepository;
import com.example.learning.services.AttendanceService;
import com.example.learning.services.SessionService;
import jakarta.servlet.http.HttpSession;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.*;

import static com.example.learning.security.AuthUtil.*;


@RestController
@RequestMapping("/api/attendance")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class AttendanceController {
//    private final AttendanceService service;
//
//
//    @GetMapping
//    public List<AttendanceDto> listBySession(@RequestParam Long sessionId){
//        return service.listBySession(sessionId);
//    }
//
//
//    @PostMapping
//    public AttendanceDto create(@RequestBody AttendanceDto d){ return service.create(d); }
//
//
//    @PutMapping("/{id}")
//    public AttendanceDto update(@PathVariable Long id, @RequestParam AttendanceStatus status){
//        return service.update(id, status);
//    }
//
//
//    @DeleteMapping("/{id}")
//    public void delete(@PathVariable Long id){ service.delete(id); }

    private final AttendanceService service;
    private final SessionService sessionService;
    private final CourseRepository courseRepo;
    private final UserRepository userRepo;

    private void ensureCanAccessSession(User me, Long sessionId) {
        SessionDto ses = sessionService.get(sessionId);
        Course c = courseRepo.findById(ses.getCourseId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        if (isTeacher(me) && !c.getTeacher().getId().equals(me.getId()))
            throw new ResponseStatusException(HttpStatus.FORBIDDEN);
    }

    @GetMapping
    public List<AttendanceDto> list(@RequestParam Long sessionId, HttpSession s) {
        User me = currentUser(userRepo); requireRole(me, Role.ADMIN, Role.TEACHER);
        ensureCanAccessSession(me, sessionId);
        return service.listBySession(sessionId);
    }

    @PostMapping
    public AttendanceDto create(@RequestBody AttendanceDto d, HttpSession s) {
        User me = currentUser(userRepo); requireRole(me, Role.ADMIN, Role.TEACHER);
        ensureCanAccessSession(me, d.getSessionId());
        return service.create(d);
    }

    @PutMapping("/{id}")
    public AttendanceDto update(@PathVariable Long id, @RequestParam String status, HttpSession s) {
        User me = currentUser(userRepo); requireRole(me, Role.ADMIN, Role.TEACHER);
        AttendanceDto ex = service.get(id);
        ensureCanAccessSession(me, ex.getSessionId());
        return service.updateStatus(id, status);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id, HttpSession s) {
        User me = currentUser(userRepo); requireRole(me, Role.ADMIN, Role.TEACHER);
        AttendanceDto ex = service.get(id);
        ensureCanAccessSession(me, ex.getSessionId());
        service.delete(id);
    }
}
