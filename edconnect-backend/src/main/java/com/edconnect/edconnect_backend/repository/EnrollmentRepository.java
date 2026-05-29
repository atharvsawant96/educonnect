package com.edconnect.edconnect_backend.repository;

import com.edconnect.edconnect_backend.entity.Enrollment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface EnrollmentRepository extends JpaRepository<Enrollment, Long> {

    Optional<Enrollment> findByClassroomIdAndStudentId(Long classroomId, Long studentId);

    boolean existsByClassroomIdAndStudentId(Long classroomId, Long studentId);

    List<Enrollment> findByClassroomId(Long classroomId);
}
