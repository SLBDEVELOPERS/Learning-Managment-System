package com.example.learning.services;

import com.example.learning.dto.UserDto;
import com.example.learning.entities.User;
import com.example.learning.repositories.UserRepository;
import com.example.learning.util.Mapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.*;


@Service @RequiredArgsConstructor
public class UserService {
    private final UserRepository repo;


    public List<UserDto> list(){ return repo.findAll().stream().map(Mapper::toDto).toList(); }
    public UserDto get(Long id){ return repo.findById(id).map(Mapper::toDto).orElseThrow(); }
    public UserDto create(UserDto d){
        User u = User.builder()
                .name(d.getName()).email(d.getEmail()).phone(d.getPhone())
                .password("pass") // simple placeholder
                .role(d.getRole()).grade(d.getGrade()).build();
        return Mapper.toDto(repo.save(u));
    }
    public UserDto update(Long id, UserDto d){
        User u = repo.findById(id).orElseThrow();
        u.setName(d.getName()); u.setEmail(d.getEmail()); u.setPhone(d.getPhone());
        u.setRole(d.getRole()); u.setGrade(d.getGrade());
        return Mapper.toDto(repo.save(u));
    }
    public void delete(Long id){ repo.deleteById(id); }
}
