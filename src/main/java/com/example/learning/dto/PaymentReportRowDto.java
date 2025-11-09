package com.example.learning.dto;

import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class PaymentReportRowDto {
    private Long enrollmentId;
    private Long userId;
    private String studentName;

    private Long courseId;
    private String courseTitle;

    private Integer year;
    private Integer month;

    private Double amount;  // 0 for unpaid
    private String status;  // PAID | UNPAID

    private String teacherName; // optional
}
