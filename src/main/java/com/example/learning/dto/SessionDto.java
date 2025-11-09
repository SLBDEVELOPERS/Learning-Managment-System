package com.example.learning.dto;

import lombok.*;
import java.time.LocalDateTime;


@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class SessionDto {
    private Long id;
    private Long courseId;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private String location;
    private String meetLink;
}
