package com.edconnect.edconnect_backend.service;

import com.edconnect.edconnect_backend.dto.request.ClassroomRequest;
import com.edconnect.edconnect_backend.dto.response.ClassroomResponse;
import com.edconnect.edconnect_backend.dto.response.UserResponse;
import com.edconnect.edconnect_backend.entity.Classroom;
import com.edconnect.edconnect_backend.entity.Enrollment;
import com.edconnect.edconnect_backend.entity.User;
import com.edconnect.edconnect_backend.repository.ClassroomRepository;
import com.edconnect.edconnect_backend.repository.EnrollmentRepository;
import com.edconnect.edconnect_backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ClassroomService {

    private final ClassroomRepository classroomRepository;
    private final UserRepository userRepository;
    private final EnrollmentRepository enrollmentRepository;

    public ClassroomResponse createClass(ClassroomRequest request, Long teacherId) {
        User teacher = userRepository.findById(teacherId)
                .orElseThrow(() -> new RuntimeException("Teacher not found"));

        String classCode = generateClassCode();

        Classroom classroom = Classroom.builder()
                .name(request.getName())
                .section(request.getSection())
                .subject(request.getSubject())
                .code(classCode)
                .teacher(teacher)
                .build();

        Classroom savedClass = classroomRepository.save(classroom);

        return mapToResponse(savedClass);
    }

    public ClassroomResponse joinClass(String code, Long studentId) {
        Classroom classroom = classroomRepository.findByCode(code)
                .orElseThrow(() -> new RuntimeException("Invalid class code"));

        User student = userRepository.findById(studentId)
                .orElseThrow(() -> new RuntimeException("Student not found"));

        boolean alreadyJoined = enrollmentRepository.existsByClassroomIdAndStudentId(classroom.getId(), studentId);
        if (alreadyJoined) {
            throw new RuntimeException("You have already joined this class");
        }

        Enrollment enrollment = Enrollment.builder()
                .classroom(classroom)
                .student(student)
                .build();

        enrollmentRepository.save(enrollment);

        return mapToResponse(classroom);
    }

    public List<ClassroomResponse> getMyClasses(Long userId) {
        User user = userRepository.findById(userId).orElseThrow();

        List<Classroom> classes;

        if (user.getRole() == com.edconnect.edconnect_backend.entity.Role.TEACHER) {
            classes = classroomRepository.findByTeacherId(userId);
        } else {
            classes = classroomRepository.findByStudentId(userId);
        }

        return classes.stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public ClassroomResponse getClassById(Long classroomId) {
        Classroom classroom = classroomRepository.findById(classroomId)
                .orElseThrow(() -> new RuntimeException("Classroom not found"));

        return mapToResponse(classroom);
    }

    public List<UserResponse> getStudentsByClassroom(Long classroomId) {
        classroomRepository.findById(classroomId)
                .orElseThrow(() -> new RuntimeException("Classroom not found"));

        return enrollmentRepository.findByClassroomId(classroomId).stream()
                .map(enrollment -> UserResponse.builder()
                        .id(enrollment.getStudent().getId())
                        .name(enrollment.getStudent().getName())
                        .email(enrollment.getStudent().getEmail())
                        .role(enrollment.getStudent().getRole())
                        .build())
                .collect(Collectors.toList());
    }

    private String generateClassCode() {
        return "EDU" + UUID.randomUUID().toString().substring(0, 6).toUpperCase();
    }

    private ClassroomResponse mapToResponse(Classroom classroom) {
        return ClassroomResponse.builder()
                .id(classroom.getId())
                .name(classroom.getName())
                .section(classroom.getSection())
                .subject(classroom.getSubject())
                .code(classroom.getCode())
                .createdAt(classroom.getCreatedAt())
                .totalStudents(classroom.getEnrollments() != null ? classroom.getEnrollments().size() : 0)
                // Add this line:
                .teacher(UserResponse.builder()
                        .id(classroom.getTeacher().getId())
                        .name(classroom.getTeacher().getName())
                        .email(classroom.getTeacher().getEmail())
                        .role(classroom.getTeacher().getRole())
                        .build())
                .build();
    }
    
    public void validateTeacherAccess(Long classroomId, Long userId) {
        Classroom classroom = classroomRepository.findById(classroomId)
                .orElseThrow(() -> new RuntimeException("Classroom not found"));

        if (!classroom.getTeacher().getId().equals(userId)) {
            throw new RuntimeException("Only teacher can perform this action");
        }
    }
}
