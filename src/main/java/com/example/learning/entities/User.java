package com.example.learning.entities;

import com.example.learning.dto.enums.Role;
import jakarta.persistence.*;
import lombok.*;


@Entity @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class User {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable=false)
    private String name;
    @Column(unique=true, nullable=false)
    private String email;
    private String phone;
    private String password; // simple for now (hash later)
    @Enumerated(EnumType.STRING)
    private Role role;
    private Integer grade; // for students only (1..13)
}
