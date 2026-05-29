package com.edconnect.edconnect_backend.service;

import com.edconnect.edconnect_backend.dto.request.PostRequest;
import com.edconnect.edconnect_backend.dto.response.PostResponse;
import com.edconnect.edconnect_backend.entity.Classroom;
import com.edconnect.edconnect_backend.entity.Post;
import com.edconnect.edconnect_backend.entity.PostType;
import com.edconnect.edconnect_backend.entity.User;
import com.edconnect.edconnect_backend.repository.ClassroomRepository;
import com.edconnect.edconnect_backend.repository.PostRepository;
import com.edconnect.edconnect_backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PostService {

    private final PostRepository postRepository;
    private final ClassroomRepository classroomRepository;
    private final UserRepository userRepository;

    public PostResponse createPost(Long classroomId, PostRequest request, Long userId) {
        return createPost(classroomId, request.getContent(), request.getType(), null, userId);
    }

    public PostResponse createPost(Long classroomId, String content, String type, String fileUrl, Long userId) {
        Classroom classroom = classroomRepository.findById(classroomId)
                .orElseThrow(() -> new RuntimeException("Classroom not found"));

        User author = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Post post = Post.builder()
                .content(content)
                .type(type != null ? PostType.valueOf(type) : PostType.ANNOUNCEMENT)
                .fileUrl(fileUrl)
                .classroom(classroom)
                .author(author)
                .build();

        Post savedPost = postRepository.save(post);

        return mapToResponse(savedPost);
    }

    public List<PostResponse> getPostsByClassroom(Long classroomId) {
        List<Post> posts = postRepository.findByClassroomIdOrderByCreatedAtDesc(classroomId);
        return posts.stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    private PostResponse mapToResponse(Post post) {
        return PostResponse.builder()
                .id(post.getId())
                .content(post.getContent())
                .type(post.getType().name())
                .authorName(post.getAuthor().getName())
                .fileUrl(post.getFileUrl())
                .createdAt(post.getCreatedAt())
                .build();
    }
}
