package com.edconnect.edconnect_backend.dto.response;

import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ClassroomResponse {

    private Long id;
    private String name;
    private String section;
    private String subject;
    private String code;
    private UserResponse teacher;
    private int totalStudents;
    private LocalDateTime createdAt;
}