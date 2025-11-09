package com.example.learning.entities;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;


@Entity @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
@Table(name="course_session")
public class Session {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(optional=false)
    private Course course;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private String location; // e.g., Room 101 or Online
    private String meetLink; // optional
}
