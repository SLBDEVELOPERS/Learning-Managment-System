package com.example.learning.entities;

import jakarta.persistence.*;
import lombok.*;


@Entity @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
@Table(uniqueConstraints = @UniqueConstraint(columnNames={"subject_id","grade","year"}))
public class Course {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(optional=false)
    private Subject subject;
    @Column(nullable=false)
    private Integer grade; // 1..13
    @Column(nullable=false)
    private Integer year; // academic year, e.g., 2025
    @ManyToOne(optional=false)
    private User teacher; // owning teacher

    @Column(nullable=false)
    private Double monthlyFee = 0.0;
}