package com.example.learning.controller;

import com.example.learning.dto.PaymentProofDto;
import com.example.learning.dto.enums.PaymentStatus;
import com.example.learning.entities.PaymentProof;
import com.example.learning.repositories.PaymentProofRepository;
import com.example.learning.services.PaymentService;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class PaymentController {
    private final PaymentService paymentService;
    private final PaymentProofRepository proofRepo;


    @PostMapping("/proofs")
    public PaymentProofDto upload(
            @RequestParam Long enrollmentId,
            @RequestParam Double amount,
            @RequestParam String method,
            @RequestParam(required=false) String note,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(required=false) Integer periodYear,    // NEW
            @RequestParam(required=false) Integer periodMonth,   // NEW
            @RequestParam MultipartFile file) throws Exception {
        PaymentProof pp = paymentService.uploadProof(enrollmentId, amount, method, note, date, periodYear,periodMonth,file);
        return toDto(pp);
    }


    @GetMapping("/proofs")
    public List<PaymentProofDto> list(@RequestParam(required=false) PaymentStatus status) {
        List<PaymentProof> list = status==null ? proofRepo.findAll() : proofRepo.findByStatus(status);
        return list.stream().map(this::toDto).toList();
    }


    @PostMapping("/proofs/{id}/approve")
    public PaymentProofDto approve(@PathVariable Long id) {
        return toDto(paymentService.approve(id, null));
    }


    @PostMapping("/proofs/{id}/reject")
    public PaymentProofDto reject(@PathVariable Long id, @RequestParam String reason) {
        return toDto(paymentService.reject(id, null, reason));
    }


    private PaymentProofDto toDto(PaymentProof p) {
        return PaymentProofDto.builder()
                .id(p.getId())
                .enrollmentId(p.getEnrollment().getId())
                .amount(p.getAmount())
                .method(p.getMethod())
                .date(p.getDate())
                .note(p.getNote())
                .status(p.getStatus())
                .periodYear(p.getPeriodYear())
                .periodMonth(p.getPeriodMonth())
                .fileUrl("/api/payments/proofs/" + p.getId() + "/file")
                .build();
    }


    // serving uploaded file back (very simple)
    @GetMapping("/proofs/{id}/file")
    public ResponseEntity<Resource> file(@PathVariable Long id) throws Exception {
        PaymentProof p = proofRepo.findById(id).orElseThrow();
        java.nio.file.Path path = java.nio.file.Path.of(p.getFilePath());
        org.springframework.core.io.Resource res = new org.springframework.core.io.UrlResource(path.toUri());
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=" + path.getFileName())
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .body(res);
    }
}