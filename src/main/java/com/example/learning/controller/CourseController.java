package com.example.learning.controller;

import com.example.learning.dto.CourseDto;
import com.example.learning.dto.enums.Role;
import com.example.learning.entities.User;
import com.example.learning.repositories.UserRepository;
import com.example.learning.services.CourseService;
import jakarta.servlet.http.HttpSession;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import java.util.*;

import static com.example.learning.security.AuthUtil.currentUser;
import static com.example.learning.security.AuthUtil.requireRole;


@RestController
@RequestMapping("/api/courses")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class CourseController {
//    private final CourseService courseService;
//    @GetMapping
//    public List<CourseDto> list() {
//        return courseService.list();
//    }
//
//    @GetMapping("/{id}")
//    public CourseDto get(@PathVariable Long id) { return courseService.get(id); }
//
//    @PostMapping
//    public CourseDto create(@RequestBody CourseDto d) { return courseService.create(d); }
//
//    @PutMapping("/{id}")
//    public CourseDto update(@PathVariable Long id, @RequestBody CourseDto d) { return courseService.update(id, d); }
//
//    @DeleteMapping("/{id}")
//    public void delete(@PathVariable Long id) { courseService.delete(id); }

    private final CourseService service;
    private final UserRepository userRepo;

    @GetMapping
    public List<CourseDto> list(HttpSession s) {

//        User me = currentUser(userRepo); requireRole(me, Role.ADMIN);
//        return service.list();

        currentUser(userRepo);
        return service.list();
    }

    @GetMapping("/{id}")
    public CourseDto get(@PathVariable Long id, HttpSession s) {
        currentUser(userRepo);
        return service.get(id);
    }

    @PostMapping
    public CourseDto create(@RequestBody CourseDto d, HttpSession s) {
        User me = currentUser(userRepo); requireRole(me, Role.ADMIN);
        return service.create(d);
    }

    @PutMapping("/{id}")
    public CourseDto update(@PathVariable Long id, @RequestBody CourseDto d, HttpSession s) {
        User me = currentUser(userRepo); requireRole(me, Role.ADMIN);
        return service.update(id, d);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id, HttpSession s) {
        User me = currentUser(userRepo); requireRole(me, Role.ADMIN);
        service.delete(id);
    }
}