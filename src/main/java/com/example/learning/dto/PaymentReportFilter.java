package com.example.learning.dto;

import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class PaymentReportFilter {
    private Integer year;      // required
    private Integer month;     // required
    private Long courseId;     // optional
    private Long teacherId;    // optional (if Course has teacher)
    private Boolean onlyUnpaid;// optional
}
