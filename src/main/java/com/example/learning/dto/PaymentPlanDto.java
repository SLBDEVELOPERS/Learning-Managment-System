package com.example.learning.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PaymentPlanDto {
    private Long id;

    // Link to the course this plan belongs to
    private Long courseId;

    // "ONE_TIME" or "MONTHLY" (keeping it simple as String)
    private String type;

    // Amount in whole currency units (e.g., LKR)
    private Integer amount;

    // For MONTHLY plans: day of month payment is due (1–31). Null for ONE_TIME.
    private Integer dueDay;
}
