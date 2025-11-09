package com.example.learning.services;

import com.example.learning.dto.AttendanceDto;
import com.example.learning.entities.*;
import com.example.learning.dto.enums.AttendanceStatus;
import com.example.learning.repositories.*;
import com.example.learning.util.Mapper;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.*;


@Service @RequiredArgsConstructor
public class AttendanceService {
    private final AttendanceRepository attendanceRepo;
    private final SessionRepository sessionRepo;
    private final UserRepository userRepo;


    public List<AttendanceDto> listBySession(Long sessionId){
        return attendanceRepo.findBySessionId(sessionId).stream().map(Mapper::toDto).toList();
    }


    public AttendanceDto create(AttendanceDto d){
        Session s = sessionRepo.findById(d.getSessionId()).orElseThrow();
        User student = userRepo.findById(d.getStudentId()).orElseThrow();
        User marker = (d.getMarkedById()==null) ? null : userRepo.findById(d.getMarkedById()).orElse(null);
        Attendance a = Attendance.builder().session(s).student(student)
                .status(d.getStatus()==null?AttendanceStatus.PRESENT:d.getStatus())
                .markedBy(marker).build();
        return Mapper.toDto(attendanceRepo.save(a));
    }


    public AttendanceDto update(Long id, AttendanceStatus status){
        Attendance a = attendanceRepo.findById(id).orElseThrow();
        a.setStatus(status);
        return Mapper.toDto(attendanceRepo.save(a));
    }


    public void delete(Long id){ attendanceRepo.deleteById(id); }

    public AttendanceDto get(Long id) {
        return attendanceRepo.findById(id).map(Mapper::toDto)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Attendance not found"));
    }

    public AttendanceDto updateStatus(Long id, String status) {
        Attendance a = attendanceRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Attendance not found"));
        AttendanceStatus st;
        try {
            st = AttendanceStatus.valueOf(status.toUpperCase());
        } catch (IllegalArgumentException ex) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid status");
        }
        a.setStatus(st);
        return Mapper.toDto(attendanceRepo.save(a));
    }
}
