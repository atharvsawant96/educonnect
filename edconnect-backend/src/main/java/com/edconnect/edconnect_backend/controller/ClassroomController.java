package com.edconnect.edconnect_backend.controller;

import com.edconnect.edconnect_backend.dto.request.ClassroomRequest;
import com.edconnect.edconnect_backend.dto.response.ClassroomResponse;
import com.edconnect.edconnect_backend.dto.response.UserResponse;
import com.edconnect.edconnect_backend.service.ClassroomService;
import com.edconnect.edconnect_backend.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/classes")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class ClassroomController {

    private final ClassroomService classroomService;
    private final JwtUtil jwtUtil;

    @PostMapping
    public ResponseEntity<ClassroomResponse> createClass(
            @RequestBody ClassroomRequest request,
            @RequestHeader("Authorization") String token) {

        Long userId = extractUserId(token);
        ClassroomResponse response = classroomService.createClass(request, userId);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/join/{code}")
    public ResponseEntity<ClassroomResponse> joinClass(
            @PathVariable String code,
            @RequestHeader("Authorization") String token) {

        Long userId = extractUserId(token);
        ClassroomResponse response = classroomService.joinClass(code, userId);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/me")
    public ResponseEntity<List<ClassroomResponse>> getMyClasses(
            @RequestHeader("Authorization") String token) {

        Long userId = extractUserId(token);
        List<ClassroomResponse> classes = classroomService.getMyClasses(userId);
        return ResponseEntity.ok(classes);
    }

    @GetMapping("/{id}")
    public ResponseEntity<ClassroomResponse> getClassById(@PathVariable Long id) {
        ClassroomResponse response = classroomService.getClassById(id);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}/students")
    public ResponseEntity<List<UserResponse>> getStudents(@PathVariable Long id) {
        List<UserResponse> students = classroomService.getStudentsByClassroom(id);
        return ResponseEntity.ok(students);
    }

    private Long extractUserId(String token) {
        String cleanToken = token.replace("Bearer ", "");
        return jwtUtil.extractUserId(cleanToken);
    }
}
