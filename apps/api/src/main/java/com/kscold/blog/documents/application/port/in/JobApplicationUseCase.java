package com.kscold.blog.documents.application.port.in;

import com.kscold.blog.documents.application.dto.SaveJobCommand;
import com.kscold.blog.documents.domain.model.JobApplication;
import org.springframework.data.domain.Page;

public interface JobApplicationUseCase {
    Page<JobApplication> list(String ownerId, int page, int size);

    JobApplication get(String ownerId, String id);

    JobApplication create(SaveJobCommand command);

    JobApplication update(String id, SaveJobCommand command);
}
