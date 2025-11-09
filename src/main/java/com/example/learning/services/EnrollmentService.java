package com.example.learning.services;

import com.example.learning.dto.EnrollmentDto;
import com.example.learning.entities.*;
import com.example.learning.repositories.*;
import com.example.learning.util.Mapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.*;


@Service @RequiredArgsConstructor
public class EnrollmentService {
    private final EnrollmentRepository enrollmentRepo;
    private final CourseRepository courseRepo;
    private final UserRepository userRepo;


    public List<EnrollmentDto> listAll(){
        return enrollmentRepo.findAll().stream().map(Mapper::toDto).toList();
    }


    public List<EnrollmentDto> listByCourse(Long courseId){
        return enrollmentRepo.findByCourseId(courseId).stream().map(Mapper::toDto).toList();
    }


    public List<EnrollmentDto> listByStudent(Long studentId){
        return enrollmentRepo.findByStudentId(studentId).stream().map(Mapper::toDto).toList();
    }


    public EnrollmentDto get(Long id){
        return enrollmentRepo.findById(id).map(Mapper::toDto).orElseThrow();
    }


    @Transactional
    public EnrollmentDto create(EnrollmentDto d){
        Course c = courseRepo.findById(d.getCourseId()).orElseThrow();
        User s = userRepo.findById(d.getStudentId()).orElseThrow();
        enrollmentRepo.findByCourseIdAndStudentId(c.getId(), s.getId()).ifPresent(e -> {
            throw new IllegalStateException("Student already enrolled in this course");
        });
        Enrollment e = Enrollment.builder()
                .course(c)
                .student(s)
                .status(d.getStatus()==null?"PENDING":d.getStatus())
                .build();
        return Mapper.toDto(enrollmentRepo.save(e));
    }


    @Transactional
    public EnrollmentDto updateStatus(Long id, String status){
        Enrollment e = enrollmentRepo.findById(id).orElseThrow();
        e.setStatus(status);
        return Mapper.toDto(enrollmentRepo.save(e));
    }


    public void delete(Long id){ enrollmentRepo.deleteById(id); }
}
