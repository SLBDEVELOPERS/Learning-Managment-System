package com.example.learning.controller;

import com.example.learning.dto.SubjectDto;
import com.example.learning.dto.enums.Role;
import com.example.learning.entities.User;
import com.example.learning.repositories.UserRepository;
import com.example.learning.services.SubjectService;
import jakarta.servlet.http.HttpSession;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import java.util.*;

import static com.example.learning.security.AuthUtil.currentUser;
import static com.example.learning.security.AuthUtil.requireRole;


@RestController
@RequestMapping("/api/subjects")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class SubjectController {
    private final SubjectService service;
    private final UserRepository userRepo;

    @GetMapping
    public List<SubjectDto> list(HttpSession s) {
        currentUser(userRepo); // just ensure logged in
        return service.list();
    }

    @GetMapping("/{id}")
    public SubjectDto get(@PathVariable Long id, HttpSession s) {
        currentUser(userRepo);
        return service.get(id);
    }

    @PostMapping
    public SubjectDto create(@RequestBody SubjectDto d, HttpSession s) {
        User me = currentUser(userRepo); requireRole(me, Role.ADMIN);
        return service.create(d);
    }

    @PutMapping("/{id}")
    public SubjectDto update(@PathVariable Long id, @RequestBody SubjectDto d, HttpSession s) {
        User me = currentUser(userRepo); requireRole(me, Role.ADMIN);
        return service.update(id, d);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id, HttpSession s) {
        User me = currentUser(userRepo); requireRole(me, Role.ADMIN);
        service.delete(id);
    }
}
