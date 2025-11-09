package com.example.learning.dto;

import com.example.learning.dto.enums.Role;
import lombok.*;


@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class UserDto {
    private Long id;
    private String name;
    private String email;
    private String phone;
    private Role role;
    private Integer grade; // for students
}
