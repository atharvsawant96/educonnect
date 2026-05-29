package com.edconnect.edconnect_backend.dto.request;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PostRequest {

    private String content;

    private String type; // ANNOUNCEMENT or MATERIAL
}