package com.edconnect.edconnect_backend.dto.request;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ClassroomRequest {

    
    private String name;

    private String section;
    private String subject;
}