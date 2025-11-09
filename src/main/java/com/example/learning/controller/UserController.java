package com.example.learning.controller;

import com.example.learning.dto.UserDto;
import com.example.learning.dto.enums.Role;
import com.example.learning.entities.User;
import com.example.learning.repositories.UserRepository;
import com.example.learning.services.UserService;
import jakarta.servlet.http.HttpSession;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import java.util.*;

import static com.example.learning.security.AuthUtil.currentUser;
import static com.example.learning.security.AuthUtil.requireRole;


@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class UserController {
    private final UserService service;
    private final UserRepository userRepo;

    @GetMapping
    public List<UserDto> list(HttpSession s) {
        User me = currentUser(userRepo); requireRole(me, Role.ADMIN);
        return service.list();
    }

    @GetMapping("/{id}")
    public UserDto get(@PathVariable Long id, HttpSession s) {
        User me = currentUser(userRepo); requireRole(me, Role.ADMIN);
        return service.get(id);
    }

    @PostMapping
    public UserDto create(@RequestBody UserDto d, HttpSession s) {
        User me = currentUser(userRepo); requireRole(me, Role.ADMIN);
        return service.create(d);
    }

    @PutMapping("/{id}")
    public UserDto update(@PathVariable Long id, @RequestBody UserDto d, HttpSession s) {
        User me = currentUser(userRepo); requireRole(me, Role.ADMIN);
        return service.update(id, d);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id, HttpSession s) {
        User me = currentUser(userRepo); requireRole(me, Role.ADMIN);
        service.delete(id);
    }
}
