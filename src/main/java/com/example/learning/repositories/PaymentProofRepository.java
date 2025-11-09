package com.example.learning.repositories;

import com.example.learning.dto.enums.PaymentStatus;
import com.example.learning.entities.PaymentProof;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface PaymentProofRepository extends JpaRepository<PaymentProof, Long> {
    List<PaymentProof> findByEnrollmentId(Long enrollmentId);
    List<PaymentProof> findByStatus(PaymentStatus status);

    // NEW: all APPROVED for a period (optionally filter by course in service)
    @Query("""
      select p from PaymentProof p
       where p.status = com.example.learning.dto.enums.PaymentStatus.APPROVED
         and p.periodYear = :year and p.periodMonth = :month
    """)
    List<PaymentProof> findApprovedForPeriod(@Param("year") Integer year, @Param("month") Integer month);

    @Query("""
      select count(p) from PaymentProof p
       where p.status = com.example.learning.dto.enums.PaymentStatus.APPROVED
         and p.enrollment.id = :enrollmentId
         and p.periodYear = :year and p.periodMonth = :month
    """)
    long countApprovedForEnrollmentAndPeriod(@Param("enrollmentId") Long enrollmentId,
                                             @Param("year") Integer year,
                                             @Param("month") Integer month);

    @Query("""
  select coalesce(sum(p.amount), 0)
  from PaymentProof p
  where p.status = com.example.learning.dto.enums.PaymentStatus.APPROVED
    and p.enrollment.id = :enrollmentId
    and p.periodYear = :year
    and p.periodMonth = :month
""")
    Double sumApprovedForEnrollmentAndPeriod(Long enrollmentId, Integer year, Integer month);
}
