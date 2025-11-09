package com.example.learning.controller;

import com.example.learning.dto.EnrollmentDto;
import com.example.learning.dto.enums.Role;
import com.example.learning.entities.User;
import com.example.learning.repositories.UserRepository;
import com.example.learning.services.EnrollmentService;
import jakarta.servlet.http.HttpSession;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import java.util.*;

import static com.example.learning.security.AuthUtil.*;


@RestController
@RequestMapping("/api/enrollments")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class EnrollmentController {
//    private final EnrollmentService service;
//
//
//    @GetMapping
//    public List<EnrollmentDto> list(@RequestParam(required=false) Long courseId,
//                                    @RequestParam(required=false) Long studentId){
//        if (courseId != null) return service.listByCourse(courseId);
//        if (studentId != null) return service.listByStudent(studentId);
//        return service.listAll();
//    }
//
//
//    @GetMapping("/{id}")
//    public EnrollmentDto get(@PathVariable Long id){ return service.get(id); }
//
//
//    @PostMapping
//    public EnrollmentDto create(@RequestBody EnrollmentDto d){ return service.create(d); }
//
//
//    @PutMapping("/{id}/status")
//    public EnrollmentDto updateStatus(@PathVariable Long id, @RequestParam String status){
//        return service.updateStatus(id, status);
//    }
//
//
//    @DeleteMapping("/{id}")
//    public void delete(@PathVariable Long id){ service.delete(id); }

    private final EnrollmentService service;
    private final UserRepository userRepo;

    @GetMapping
    public List<EnrollmentDto> list(
            @RequestParam(required = false) Long courseId,
            @RequestParam(required = false) Long studentId,
            HttpSession s) {
        User me = currentUser(userRepo);
        if (isStudent(me)) {
            // student can only see their own enrollments (ignore any studentId passed)
            return service.listByStudent(me.getId());
        }
        // admin/teacher can filter or see all
        if (courseId != null) return service.listByCourse(courseId);
        if (studentId != null) return service.listByStudent(studentId);
        return service.listAll();
    }

    @GetMapping("/{id}")
    public EnrollmentDto get(@PathVariable Long id, HttpSession s) {
        User me = currentUser(userRepo);
        EnrollmentDto dto = service.get(id);
        if (isStudent(me) && !me.getId().equals(dto.getStudentId()))
            throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.FORBIDDEN);
        return dto;
    }

    @PostMapping
    public EnrollmentDto create(@RequestBody EnrollmentDto d, HttpSession s) {
        User me = currentUser(userRepo); requireRole(me, Role.ADMIN, Role.TEACHER);
        return service.create(d);
    }

    @PutMapping("/{id}/status")
    public EnrollmentDto updateStatus(@PathVariable Long id, @RequestParam String status, HttpSession s) {
        User me = currentUser(userRepo); requireRole(me, Role.ADMIN, Role.TEACHER);
        return service.updateStatus(id, status);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id, HttpSession s) {
        User me = currentUser(userRepo); requireRole(me, Role.ADMIN);
        service.delete(id);
    }
}
