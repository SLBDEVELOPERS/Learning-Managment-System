package com.example.learning.entities;

import com.example.learning.dto.enums.AttendanceStatus;
import jakarta.persistence.*;
import lombok.*;


@Entity @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
@Table(uniqueConstraints=@UniqueConstraint(columnNames={"session_id","student_id"}))
public class Attendance {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(optional=false)
    private Session session;
    @ManyToOne(optional=false)
    private User student;
    @Enumerated(EnumType.STRING)
    private AttendanceStatus status;
    @ManyToOne
    private User markedBy; // teacher/admin
}
