package com.example.learning.services;

import com.example.learning.dto.SessionDto;
import com.example.learning.entities.*;
import com.example.learning.repositories.*;
import com.example.learning.util.Mapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.*;


@Service @RequiredArgsConstructor
public class SessionService {
    private final SessionRepository sessionRepo;
    private final CourseRepository courseRepo;


    public List<SessionDto> list(Long courseId){
        List<Session> sessions = (courseId==null)? sessionRepo.findAll() : sessionRepo.findByCourseId(courseId);
        return sessions.stream().map(Mapper::toDto).toList();
    }


    public SessionDto get(Long id){ return sessionRepo.findById(id).map(Mapper::toDto).orElseThrow(); }


    public SessionDto create(SessionDto d){
        Course c = courseRepo.findById(d.getCourseId()).orElseThrow();
        Session s = Session.builder()
                .course(c).startTime(d.getStartTime()).endTime(d.getEndTime())
                .location(d.getLocation()).meetLink(d.getMeetLink()).build();
        return Mapper.toDto(sessionRepo.save(s));
    }


    public SessionDto update(Long id, SessionDto d){
        Session s = sessionRepo.findById(id).orElseThrow();
        if (d.getCourseId()!=null) s.setCourse(courseRepo.findById(d.getCourseId()).orElseThrow());
        s.setStartTime(d.getStartTime()); s.setEndTime(d.getEndTime());
        s.setLocation(d.getLocation()); s.setMeetLink(d.getMeetLink());
        return Mapper.toDto(sessionRepo.save(s));
    }


    public void delete(Long id){ sessionRepo.deleteById(id); }
}