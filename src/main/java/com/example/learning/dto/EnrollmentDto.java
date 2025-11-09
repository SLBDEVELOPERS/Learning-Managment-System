package com.example.learning.dto;

import lombok.*;


@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class EnrollmentDto {
    private Long id;
    private Long courseId;
    private String subjectName;
    private Integer grade;
    private Integer year;
    private Long studentId;
    private String studentName;
    private String status; // PENDING/ACTIVE/SUSPENDED
}
