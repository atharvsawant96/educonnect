package com.edconnect.edconnect_backend.dto.request;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AssignmentRequest {

    private String title;

    private String description;

    private String dueDate;

    private Integer points;

    private String fileUrl;
}
