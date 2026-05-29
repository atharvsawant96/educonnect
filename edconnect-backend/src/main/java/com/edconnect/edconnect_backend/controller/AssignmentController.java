package com.edconnect.edconnect_backend.controller;

import com.edconnect.edconnect_backend.dto.request.AssignmentRequest;
import com.edconnect.edconnect_backend.dto.response.AssignmentResponse;
import com.edconnect.edconnect_backend.service.AssignmentService;
import com.edconnect.edconnect_backend.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/classes")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class AssignmentController {

    private final AssignmentService assignmentService;
    private final JwtUtil jwtUtil;

    @PostMapping("/{classroomId}/assignments")
    public ResponseEntity<AssignmentResponse> createAssignment(
            @PathVariable Long classroomId,
            @RequestBody AssignmentRequest request,
            @RequestHeader("Authorization") String token) {

        Long userId = extractUserId(token);
        AssignmentResponse response = assignmentService.createAssignment(classroomId, request, userId);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{classroomId}/assignments")
    public ResponseEntity<List<AssignmentResponse>> getAssignments(@PathVariable Long classroomId) {
        List<AssignmentResponse> assignments = assignmentService.getAssignmentsByClassroom(classroomId);
        return ResponseEntity.ok(assignments);
    }

    private Long extractUserId(String token) {
        String cleanToken = token.replace("Bearer ", "");
        return jwtUtil.extractUserId(cleanToken);
    }
}