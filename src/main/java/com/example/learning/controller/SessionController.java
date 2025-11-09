package com.example.learning.controller;

import com.example.learning.dto.SessionDto;
import com.example.learning.dto.enums.Role;
import com.example.learning.entities.Course;
import com.example.learning.entities.User;
import com.example.learning.repositories.CourseRepository;
import com.example.learning.repositories.UserRepository;
import com.example.learning.services.SessionService;
import jakarta.servlet.http.HttpSession;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.*;

import static com.example.learning.security.AuthUtil.*;


@RestController
@RequestMapping("/api/sessions")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class SessionController {
//    private final SessionService service;
//    @GetMapping public List<SessionDto> list(@RequestParam(required=false) Long courseId){ return service.list(courseId); }
//    @GetMapping("/{id}") public SessionDto get(@PathVariable Long id){ return service.get(id); }
//    @PostMapping public SessionDto create(@RequestBody SessionDto d){ return service.create(d); }
//    @PutMapping("/{id}") public SessionDto update(@PathVariable Long id, @RequestBody SessionDto d){ return service.update(id,d); }
//    @DeleteMapping("/{id}") public void delete(@PathVariable Long id){ service.delete(id); }

    private final SessionService service;
    private final UserRepository userRepo;
    private final CourseRepository courseRepo;

    @GetMapping
    public List<SessionDto> list(@RequestParam(required = false) Long courseId, HttpSession s) {
        currentUser(userRepo);
        return service.list(courseId);
        //return service.list();
    }

    @GetMapping("/{id}")
    public SessionDto get(@PathVariable Long id, HttpSession s) {
        currentUser(userRepo);
        return service.get(id);
    }

    @PostMapping
    public SessionDto create(@RequestBody SessionDto d, HttpSession s) {
        User me = currentUser(userRepo); requireRole(me, Role.ADMIN, Role.TEACHER);
        Course c = courseRepo.findById(d.getCourseId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Course not found"));
        if (isTeacher(me) && !c.getTeacher().getId().equals(me.getId()))
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only the course teacher can add sessions");
        return service.create(d);
    }

    @PutMapping("/{id}")
    public SessionDto update(@PathVariable Long id, @RequestBody SessionDto d, HttpSession s) {
        User me = currentUser(userRepo); requireRole(me, Role.ADMIN, Role.TEACHER);
        SessionDto existing = service.get(id);
        Course c = courseRepo.findById(existing.getCourseId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        if (isTeacher(me) && !c.getTeacher().getId().equals(me.getId()))
            throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        return service.update(id, d);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id, HttpSession s) {
        User me = currentUser(userRepo); requireRole(me, Role.ADMIN, Role.TEACHER);
        SessionDto existing = service.get(id);
        Course c = courseRepo.findById(existing.getCourseId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        if (isTeacher(me) && !c.getTeacher().getId().equals(me.getId()))
            throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        service.delete(id);
    }
}
