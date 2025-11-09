package com.example.learning.services;

import com.example.learning.dto.SubjectDto;
import com.example.learning.entities.Subject;
import com.example.learning.repositories.SubjectRepository;
import com.example.learning.util.Mapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.*;


@Service @RequiredArgsConstructor
public class SubjectService {
    private final SubjectRepository repo;
    public List<SubjectDto> list(){ return repo.findAll().stream().map(Mapper::toDto).toList(); }
    public SubjectDto get(Long id){ return repo.findById(id).map(Mapper::toDto).orElseThrow(); }
    public SubjectDto create(SubjectDto d){ return Mapper.toDto(repo.save(Subject.builder().name(d.getName()).build())); }
    public SubjectDto update(Long id, SubjectDto d){
        Subject s = repo.findById(id).orElseThrow();
        s.setName(d.getName());
        return Mapper.toDto(repo.save(s));
    }
    public void delete(Long id){ repo.deleteById(id); }
}
