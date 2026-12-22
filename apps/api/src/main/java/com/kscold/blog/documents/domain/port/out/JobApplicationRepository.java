package com.kscold.blog.documents.domain.port.out;

import com.kscold.blog.documents.domain.model.JobApplication;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface JobApplicationRepository {
    Page<JobApplication> list(String ownerId, Pageable pageable);

    Optional<JobApplication> find(String ownerId, String id);

    JobApplication save(JobApplication job);

    boolean usesDocument(String ownerId, String documentId);
}
