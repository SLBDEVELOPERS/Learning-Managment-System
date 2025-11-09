package com.example.learning.entities;

import jakarta.persistence.*;
import lombok.*;


@Entity @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class PaymentPlan {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(optional=false)
    private Course course;
    @Column(nullable=false)
    private String type; // ONE_TIME or MONTHLY (string to keep simple)
    @Column(nullable=false)
    private Integer amount; // cents or whole currency
    private Integer dueDay; // for MONTHLY
}
