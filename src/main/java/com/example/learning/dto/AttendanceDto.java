package com.example.learning.dto;

import com.example.learning.dto.enums.AttendanceStatus;
import lombok.*;


@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class AttendanceDto {
    private Long id;
    private Long sessionId;
    private Long studentId;
    private AttendanceStatus status;
    private Long markedById;
}
