package com.example.learning.services;

import com.example.learning.dto.enums.PaymentStatus;
import com.example.learning.entities.*;
import com.example.learning.repositories.*;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import java.io.File;
import java.io.IOException;
import java.nio.file.*;


@Service @RequiredArgsConstructor
public class PaymentService {
    private final PaymentProofRepository proofRepo;
    private final EnrollmentRepository enrollRepo;


    @Value("${lms.upload-dir}")
    private String uploadDir;


    public PaymentProof uploadProof(Long enrollmentId, Double amount, String method, String note, java.time.LocalDate date,Integer periodYear, Integer periodMonth, MultipartFile file) throws IOException {
        Enrollment e = enrollRepo.findById(enrollmentId).orElseThrow();
        Files.createDirectories(Path.of(uploadDir));
        String filename = "proof_" + enrollmentId + "_" + System.currentTimeMillis() + "_" + file.getOriginalFilename();
        Path dest = Path.of(uploadDir, filename);
        file.transferTo(dest);


        PaymentProof pp = PaymentProof.builder()
                .enrollment(e)
                .amount(amount)
                .method(method)
                .date(date)
                .note(note)
                .filePath(dest.toString())
                .status(PaymentStatus.PENDING)
                .periodYear(periodYear != null ? periodYear : (date != null ? date.getYear() : null))
                .periodMonth(periodMonth != null ? periodMonth : (date != null ? date.getMonthValue() : null))
                .build();
        return proofRepo.save(pp);
    }


    public PaymentProof approve(Long proofId, Long reviewerId) {
        PaymentProof pp = proofRepo.findById(proofId).orElseThrow();
        pp.setStatus(PaymentStatus.APPROVED);
// pp.setReviewedBy(userRepo.findById(reviewerId).orElse(null)); // add userRepo if needed
        return proofRepo.save(pp);
    }


    public PaymentProof reject(Long proofId, Long reviewerId, String reason) {
        PaymentProof pp = proofRepo.findById(proofId).orElseThrow();
        pp.setStatus(PaymentStatus.REJECTED);
        pp.setNote((pp.getNote()==null?"":pp.getNote()+" | ") + "REJECT: " + reason);
        return proofRepo.save(pp);
    }
}
