package com.kscold.blog.documents.application.service;

import com.kscold.blog.documents.application.dto.SaveJobCommand;
import com.kscold.blog.documents.application.port.in.JobApplicationUseCase;
import com.kscold.blog.documents.application.port.in.PrivateDocumentUseCase;
import com.kscold.blog.documents.domain.model.JobApplication;
import com.kscold.blog.documents.domain.model.JobApplication.Entry;
import com.kscold.blog.documents.domain.model.JobApplication.Material;
import com.kscold.blog.documents.domain.model.JobPolicy;
import com.kscold.blog.documents.domain.port.out.JobApplicationRepository;
import com.kscold.blog.exception.BusinessException;
import com.kscold.blog.exception.ErrorCode;
import com.kscold.blog.exception.InvalidRequestException;
import com.kscold.blog.exception.ResourceNotFoundException;
import com.kscold.blog.shared.security.AuthenticatedPrincipalPolicy;
import java.time.Instant;
import java.util.Objects;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class JobApplicationService implements JobApplicationUseCase {
    private final JobApplicationRepository jobs;
    private final PrivateDocumentUseCase documents;

    @Override
    public Page<JobApplication> list(String ownerId, int page, int size) {
        if (page < 0 || size < 1 || size > 100) {
            throw InvalidRequestException.invalidInput("공고 목록의 페이지 범위를 확인해주세요.");
        }
        return jobs.list(owner(ownerId), PageRequest.of(page, size, Sort.by("id")));
    }

    @Override
    public JobApplication get(String ownerId, String id) {
        return jobs.find(owner(ownerId), id)
                .orElseThrow(
                        () ->
                                new ResourceNotFoundException(
                                        ErrorCode.RESOURCE_NOT_FOUND, "공고를 찾을 수 없습니다."));
    }

    @Override
    public JobApplication create(SaveJobCommand command) {
        if (command.version() != null)
            throw InvalidRequestException.invalidInput("새 공고의 버전을 확인해주세요.");
        JobApplication job = JobApplication.builder().ownerId(owner(command.ownerId())).build();
        return save(job, command.entry());
    }

    @Override
    public JobApplication update(String id, SaveJobCommand command) {
        JobApplication existing = get(command.ownerId(), id);
        if (!Objects.equals(existing.getVersion(), command.version())) {
            throw new BusinessException(ErrorCode.JOB_CHANGED);
        }
        return save(existing, command.entry());
    }

    private JobApplication save(JobApplication job, Entry entry) {
        JobPolicy.validate(entry);
        var materials =
                entry.materials().stream().map(item -> resolve(job.getOwnerId(), item)).toList();
        job.revise(
                new Entry(entry.posting(), entry.progress(), materials, entry.submittedText()),
                Instant.now());
        return jobs.save(job);
    }

    private Material resolve(String ownerId, Material item) {
        if (item.documentId().isEmpty()) return item;
        var document = documents.get(ownerId, item.documentId());
        return new Material(
                item.purpose(), item.label(), document.getId(), document.getFileName(), "");
    }

    private String owner(String ownerId) {
        if (!AuthenticatedPrincipalPolicy.isAuthenticated(ownerId)) {
            throw new BusinessException(ErrorCode.UNAUTHORIZED);
        }
        return ownerId;
    }
}
