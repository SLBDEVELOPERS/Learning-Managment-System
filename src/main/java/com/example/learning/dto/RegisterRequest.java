package com.example.learning.dto;

import com.example.learning.dto.enums.Role;
import lombok.*;
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class RegisterRequest {
    private String name; private String email; private String phone; private String password;
    private Role role; // ADMIN/TEACHER/STUDENT
    private Integer grade; // optional for students
}
