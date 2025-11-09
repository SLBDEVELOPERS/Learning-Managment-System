package com.example.learning.util;

import com.example.learning.dto.*;
import com.example.learning.entities.*;


public class Mapper {
    // Implement your existing Course mapping here
    public static CourseDto toDto(Course c) {
        return CourseDto.builder()
                .id(c.getId())
                .subjectId(c.getSubject().getId())
                .subjectName(c.getSubject().getName())
                .grade(c.getGrade())
                .year(c.getYear())
                .teacherId(c.getTeacher().getId())
                .teacherName(c.getTeacher().getName())
                .build();
    }


    public static UserDto toDto(User u){
        return UserDto.builder()
                .id(u.getId()).name(u.getName()).email(u.getEmail()).phone(u.getPhone())
                .role(u.getRole()).grade(u.getGrade()).build();
    }
    public static SubjectDto toDto(Subject s){
        return SubjectDto.builder().id(s.getId()).name(s.getName()).build();
    }
    public static SessionDto toDto(Session s){
        return SessionDto.builder()
                .id(s.getId()).courseId(s.getCourse().getId())
                .startTime(s.getStartTime()).endTime(s.getEndTime())
                .location(s.getLocation()).meetLink(s.getMeetLink()).build();
    }
    public static AttendanceDto toDto(Attendance a){
        return AttendanceDto.builder()
                .id(a.getId()).sessionId(a.getSession().getId())
                .studentId(a.getStudent().getId()).status(a.getStatus())
                .markedById(a.getMarkedBy()==null?null:a.getMarkedBy().getId())
                .build();
    }
    public static EnrollmentDto toDto(Enrollment e){
        return EnrollmentDto.builder()
                .id(e.getId())
                .courseId(e.getCourse().getId())
                .subjectName(e.getCourse().getSubject().getName())
                .grade(e.getCourse().getGrade())
                .year(e.getCourse().getYear())
                .studentId(e.getStudent().getId())
                .studentName(e.getStudent().getName())
                .status(e.getStatus())
                .build();
    }
}
