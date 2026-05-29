package com.edconnect.edconnect_backend.service;

import com.edconnect.edconnect_backend.dto.request.AssignmentRequest;
import com.edconnect.edconnect_backend.dto.response.AssignmentResponse;
import com.edconnect.edconnect_backend.entity.Assignment;
import com.edconnect.edconnect_backend.entity.Classroom;
import com.edconnect.edconnect_backend.repository.AssignmentRepository;
import com.edconnect.edconnect_backend.repository.ClassroomRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AssignmentService {

    private final AssignmentRepository assignmentRepository;
    private final ClassroomRepository classroomRepository;

    public AssignmentResponse createAssignment(Long classroomId, AssignmentRequest request, Long teacherId) {
        return createAssignment(
                classroomId,
                request.getTitle(),
                request.getDescription(),
                request.getDueDate(),
                request.getFileUrl(),
                request.getPoints(),
                teacherId);
    }

    public AssignmentResponse createAssignment(
            Long classroomId, 
            String title, 
            String description, 
            String dueDateStr, 
            String fileUrl, 
            Long teacherId) {
        return createAssignment(classroomId, title, description, dueDateStr, fileUrl, 100, teacherId);
    }

    public AssignmentResponse createAssignment(
            Long classroomId,
            String title,
            String description,
            String dueDateStr,
            String fileUrl,
            Integer points,
            Long teacherId) {

        Classroom classroom = classroomRepository.findById(classroomId)
                .orElseThrow(() -> new RuntimeException("Classroom not found"));

        // Simple teacher validation (you can improve later)
        if (!classroom.getTeacher().getId().equals(teacherId)) {
            throw new RuntimeException("Only teacher can create assignment");
        }

        LocalDateTime dueDate = parseDueDate(dueDateStr);

        Assignment assignment = Assignment.builder()
                .title(title)
                .description(description)
                .dueDate(dueDate)
                .points(points != null ? points : 100)
                .fileUrl(fileUrl)
                .classroom(classroom)
                .build();

        Assignment saved = assignmentRepository.save(assignment);

        return mapToResponse(saved);
    }

    private LocalDateTime parseDueDate(String dueDateStr) {
        if (dueDateStr == null || dueDateStr.isBlank()) {
            return null;
        }

        try {
            return LocalDateTime.parse(dueDateStr);
        } catch (Exception ignored) {
            return LocalDate.parse(dueDateStr).atTime(23, 59);
        }
    }

    public List<AssignmentResponse> getAssignmentsByClassroom(Long classroomId) {
        List<Assignment> assignments = assignmentRepository.findByClassroomIdOrderByCreatedAtDesc(classroomId);
        return assignments.stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    private AssignmentResponse mapToResponse(Assignment assignment) {
        return AssignmentResponse.builder()
                .id(assignment.getId())
                .title(assignment.getTitle())
                .description(assignment.getDescription())
                .dueDate(assignment.getDueDate())
                .points(assignment.getPoints())
                .fileUrl(assignment.getFileUrl())
                .createdAt(assignment.getCreatedAt())
                .build();
    }
}
