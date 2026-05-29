package com.edconnect.edconnect_backend.controller;

import com.edconnect.edconnect_backend.dto.response.SubmissionResponse;
import com.edconnect.edconnect_backend.service.SubmissionService;
import com.edconnect.edconnect_backend.service.FileStorageService;
import com.edconnect.edconnect_backend.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class SubmissionController {

    private final SubmissionService submissionService;
    private final FileStorageService fileStorageService;
    private final JwtUtil jwtUtil;

    @PostMapping("/assignments/{assignmentId}/submit")
    public ResponseEntity<SubmissionResponse> submitAssignment(
            @PathVariable Long assignmentId,
            @RequestParam MultipartFile file,
            @RequestHeader("Authorization") String token) throws IOException {

        Long studentId = extractUserId(token);

        String fileUrl = fileStorageService.storeFile(file);
        String fullFileUrl = "/uploads/" + fileUrl;

        SubmissionResponse response = submissionService.submitAssignment(assignmentId, studentId, fullFileUrl);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/assignments/{assignmentId}/submissions")
    public ResponseEntity<List<SubmissionResponse>> getSubmissions(
            @PathVariable Long assignmentId,
            @RequestHeader("Authorization") String token) {

        Long teacherId = extractUserId(token);
        List<SubmissionResponse> response = submissionService.getSubmissionsByAssignmentForTeacher(assignmentId, teacherId);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/assignments/{assignmentId}/submission/me")
    public ResponseEntity<SubmissionResponse> getMySubmission(
            @PathVariable Long assignmentId,
            @RequestHeader("Authorization") String token) {

        Long studentId = extractUserId(token);
        SubmissionResponse response = submissionService.getMySubmission(assignmentId, studentId);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/submissions/{submissionId}")
    public ResponseEntity<Void> deleteSubmission(
            @PathVariable Long submissionId,
            @RequestHeader("Authorization") String token) {

        Long studentId = extractUserId(token);
        submissionService.deleteSubmission(submissionId, studentId);
        return ResponseEntity.noContent().build();
    }

    private Long extractUserId(String token) {
        String cleanToken = token.replace("Bearer ", "");
        return jwtUtil.extractUserId(cleanToken);
    }
}
