package com.edconnect.edconnect_backend.repository;

import com.edconnect.edconnect_backend.entity.Classroom;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ClassroomRepository extends JpaRepository<Classroom, Long> {

    Optional<Classroom> findByCode(String code);

    List<Classroom> findByTeacherId(Long teacherId);

    @Query("SELECT c FROM Classroom c JOIN c.enrollments e WHERE e.student.id = :studentId")
    List<Classroom> findByStudentId(Long studentId);
}