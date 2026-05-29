package com.edconnect.edconnect_backend.service;

import com.edconnect.edconnect_backend.dto.response.SubmissionResponse;
import com.edconnect.edconnect_backend.entity.Assignment;
import com.edconnect.edconnect_backend.entity.Submission;
import com.edconnect.edconnect_backend.entity.User;
import com.edconnect.edconnect_backend.repository.AssignmentRepository;
import com.edconnect.edconnect_backend.repository.SubmissionRepository;
import com.edconnect.edconnect_backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SubmissionService {

    private final SubmissionRepository submissionRepository;
    private final AssignmentRepository assignmentRepository;
    private final UserRepository userRepository;

    public SubmissionResponse submitAssignment(Long assignmentId, Long studentId, String fileUrl) {
        Assignment assignment = assignmentRepository.findById(assignmentId)
                .orElseThrow(() -> new RuntimeException("Assignment not found"));

        User student = userRepository.findById(studentId)
                .orElseThrow(() -> new RuntimeException("Student not found"));

        Submission submission = submissionRepository.findByAssignmentIdAndStudentId(assignmentId, studentId)
                .orElseGet(() -> Submission.builder()
                        .assignment(assignment)
                        .student(student)
                        .build());

        submission.setFileUrl(fileUrl);
        submission.setSubmittedAt(LocalDateTime.now());

        Submission saved = submissionRepository.save(submission);
        return mapToResponse(saved);
    }

    private SubmissionResponse mapToResponse(Submission submission) {
        return SubmissionResponse.builder()
                .id(submission.getId())
                .assignmentId(submission.getAssignment().getId())
                .studentId(submission.getStudent().getId())
                .studentName(submission.getStudent().getName())
                .fileUrl(submission.getFileUrl())
                .submittedAt(submission.getSubmittedAt())
                .grade(submission.getGrade())
                .feedback(submission.getFeedback())
                .gradedAt(submission.getGradedAt())
                .build();
    }
    public List<SubmissionResponse> getSubmissionsByAssignment(Long assignmentId) {
        List<Submission> submissions = submissionRepository.findByAssignmentId(assignmentId);
        return submissions.stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public List<SubmissionResponse> getSubmissionsByAssignmentForTeacher(Long assignmentId, Long teacherId) {
        Assignment assignment = assignmentRepository.findById(assignmentId)
                .orElseThrow(() -> new RuntimeException("Assignment not found"));

        if (!assignment.getClassroom().getTeacher().getId().equals(teacherId)) {
            throw new RuntimeException("Only teacher can view submissions");
        }

        return getSubmissionsByAssignment(assignmentId);
    }

    public SubmissionResponse getMySubmission(Long assignmentId, Long studentId) {
        Submission submission = submissionRepository.findByAssignmentIdAndStudentId(assignmentId, studentId)
                .orElseThrow(() -> new RuntimeException("Submission not found"));

        return mapToResponse(submission);
    }

    public void deleteSubmission(Long submissionId, Long studentId) {
        Submission submission = submissionRepository.findById(submissionId)
                .orElseThrow(() -> new RuntimeException("Submission not found"));

        if (!submission.getStudent().getId().equals(studentId)) {
            throw new RuntimeException("You can delete only your own submission");
        }

        submissionRepository.delete(submission);
    }
}
