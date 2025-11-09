package com.example.learning.entities;

import com.example.learning.dto.enums.PaymentStatus;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;


@Entity @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class PaymentProof {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(optional=false)
    private Enrollment enrollment;
    private Double amount; // submitted
    private String method; // bank slip, transfer, cash
    private LocalDate date;
    private String note;
    private String filePath; // stored under lms.upload-dir
    @Enumerated(EnumType.STRING)
    private PaymentStatus status; // PENDING/APPROVED/REJECTED
    @ManyToOne
    private User reviewedBy;

    private Integer periodYear;   // e.g., 2025
    private Integer periodMonth;  // 1..12
}
