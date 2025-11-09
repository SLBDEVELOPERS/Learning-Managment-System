package com.example.learning.repositories;

import com.example.learning.entities.Course;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CourseRepository extends JpaRepository<Course, Long> {
    List<Course> findByGrade(Integer grade);
}
