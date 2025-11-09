package com.example.learning.entities;

import jakarta.persistence.*;
import lombok.*;


@Entity @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
@Table(uniqueConstraints=@UniqueConstraint(columnNames={"course_id","student_id"}))
public class Enrollment {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(optional=false)
    private Course course;
    @ManyToOne(optional=false)
    private User student;
    @Column(nullable=false)
    private String status; // PENDING/ACTIVE/SUSPENDED
}