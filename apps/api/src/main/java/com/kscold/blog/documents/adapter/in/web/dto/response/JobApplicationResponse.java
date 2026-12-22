package com.kscold.blog.documents.adapter.in.web.dto.response;

import com.kscold.blog.documents.domain.model.JobApplication;
import java.time.Instant;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class JobApplicationResponse {
    private String id;
    private Long version;
    private JobApplication.Posting posting;
    private JobApplication.Progress progress;
    private List<JobApplication.Material> materials;
    private String submittedText;
    private List<JobApplication.Change> history;
    private Instant updatedAt;

    public static JobApplicationResponse from(JobApplication job) {
        return JobApplicationResponse.builder()
                .id(job.getId())
                .version(job.getVersion())
                .posting(job.getPosting())
                .progress(job.getProgress())
                .materials(job.getMaterials())
                .submittedText(job.getSubmittedText())
                .history(job.getHistory())
                .updatedAt(job.getUpdatedAt())
                .build();
    }
}
