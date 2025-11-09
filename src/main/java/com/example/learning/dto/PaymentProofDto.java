package com.example.learning.dto;

import com.example.learning.dto.enums.PaymentStatus;
import lombok.*;
import java.time.LocalDate;


@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class PaymentProofDto {
    private Long id;
    private Long enrollmentId;
    private Double amount;
    private String method;
    private LocalDate date;
    private String note;
    private PaymentStatus status;
    private String fileUrl; // returned to client

    // NEW
    private Integer periodYear;
    private Integer periodMonth;
}
