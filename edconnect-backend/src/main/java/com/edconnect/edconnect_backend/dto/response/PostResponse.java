package com.edconnect.edconnect_backend.dto.response;

import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PostResponse {

    private Long id;
    private String content;
    private String type;
    private String authorName;
    private String fileUrl;
    private LocalDateTime createdAt;
}