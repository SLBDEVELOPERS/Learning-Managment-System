package com.example.learning.services;

import com.example.learning.dto.*;
import com.example.learning.entities.User;
import com.example.learning.repositories.UserRepository;
import com.example.learning.util.Mapper;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;


@Service @RequiredArgsConstructor
public class AuthService {
    private final UserRepository users;

    @Autowired
    private final PasswordEncoder encoder;

    public UserDto register(RegisterRequest r){
        users.findByEmail(r.getEmail()).ifPresent(u -> { throw new IllegalStateException("Email already in use"); });
        User u = User.builder()
                .name(r.getName()).email(r.getEmail()).phone(r.getPhone())
                .password(encoder.encode(r.getPassword()))
                .role(r.getRole()).grade(r.getGrade())
                .build();
        return Mapper.toDto(users.save(u));
    }
    public UserDto verifyLogin(LoginRequest r){
        User u = users.findByEmail(r.getEmail()).orElseThrow(() -> new IllegalArgumentException("Invalid credentials"));
        if (!encoder.matches(r.getPassword(), u.getPassword())) throw new IllegalArgumentException("Invalid credentials");
        return Mapper.toDto(u);
    }
}