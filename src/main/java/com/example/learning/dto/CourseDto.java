package com.example.learning.dto;

import lombok.*;


@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class CourseDto {
    private Long id;
    private Long subjectId;
    private String subjectName;
    private Integer grade;
    private Integer year;
    private Long teacherId;
    private String teacherName;

    private Double monthlyFee;
}
