package com.edconnect.edconnect_backend.controller;

import com.edconnect.edconnect_backend.dto.request.PostRequest;
import com.edconnect.edconnect_backend.dto.response.PostResponse;
import com.edconnect.edconnect_backend.service.FileStorageService;
import com.edconnect.edconnect_backend.service.PostService;
import com.edconnect.edconnect_backend.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/classes")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class PostController {

    private final PostService postService;
    private final FileStorageService fileStorageService;
    private final JwtUtil jwtUtil;

    @PostMapping(value = "/{classroomId}/posts", consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<PostResponse> createPost(
            @PathVariable Long classroomId,
            @RequestBody PostRequest request,
            @RequestHeader("Authorization") String token) {

        Long userId = extractUserId(token);
        PostResponse response = postService.createPost(classroomId, request, userId);
        return ResponseEntity.ok(response);
    }

    @PostMapping(value = "/{classroomId}/posts", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<PostResponse> createPostWithFile(
            @PathVariable Long classroomId,
            @RequestParam String content,
            @RequestParam(defaultValue = "MATERIAL") String type,
            @RequestParam(required = false) MultipartFile file,
            @RequestHeader("Authorization") String token) throws IOException {

        Long userId = extractUserId(token);
        String fileUrl = null;
        if (file != null && !file.isEmpty()) {
            fileUrl = "/uploads/" + fileStorageService.storeFile(file);
        }

        PostResponse response = postService.createPost(classroomId, content, type, fileUrl, userId);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{classroomId}/posts")
    public ResponseEntity<List<PostResponse>> getPosts(@PathVariable Long classroomId) {
        List<PostResponse> posts = postService.getPostsByClassroom(classroomId);
        return ResponseEntity.ok(posts);
    }

    private Long extractUserId(String token) {
        String cleanToken = token.replace("Bearer ", "");
        return jwtUtil.extractUserId(cleanToken);
    }
}
