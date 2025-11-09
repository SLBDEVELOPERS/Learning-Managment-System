package com.example.learning.services;

import com.example.learning.dto.CourseDto;
import com.example.learning.entities.*;
import com.example.learning.repositories.*;
import com.example.learning.util.Mapper;
import org.springframework.stereotype.Service;
import lombok.RequiredArgsConstructor;
import java.util.*;


@Service @RequiredArgsConstructor
public class CourseService {
    private final CourseRepository courseRepo;
    private final SubjectRepository subjectRepo;
    private final UserRepository userRepo;

    public List<CourseDto> list() {
        return courseRepo.findAll().stream().map(Mapper::toDto).toList();
    }

    public CourseDto get(Long id) {
        return courseRepo.findById(id).map(Mapper::toDto).orElseThrow();
    }

    public CourseDto create(CourseDto d) {
        Subject s = subjectRepo.findById(d.getSubjectId()).orElseThrow();
        User t = userRepo.findById(d.getTeacherId()).orElseThrow(); // must be TEACHER
        Course c = Course.builder()
                .subject(s)
                .teacher(t)
                .grade(d.getGrade())
                .year(d.getYear())
                .monthlyFee(d.getMonthlyFee() == null ? 0.0 : d.getMonthlyFee())
                .build();
        return Mapper.toDto(courseRepo.save(c));
    }

    public CourseDto update(Long id, CourseDto d) {
        Course c = courseRepo.findById(id).orElseThrow();
        if (d.getSubjectId() != null) c.setSubject(subjectRepo.findById(d.getSubjectId()).orElseThrow());
        if (d.getTeacherId() != null) c.setTeacher(userRepo.findById(d.getTeacherId()).orElseThrow());
        if (d.getGrade() != null) c.setGrade(d.getGrade());
        if (d.getYear() != null) c.setYear(d.getYear());
        return Mapper.toDto(courseRepo.save(c));
    }

    public void delete(Long id) {
        courseRepo.deleteById(id);
    }
}
