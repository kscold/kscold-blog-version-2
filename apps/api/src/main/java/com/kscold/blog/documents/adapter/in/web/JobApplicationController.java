package com.kscold.blog.documents.adapter.in.web;

import com.kscold.blog.documents.adapter.in.web.dto.request.SaveJobRequest;
import com.kscold.blog.documents.adapter.in.web.dto.response.JobApplicationResponse;
import com.kscold.blog.documents.application.port.in.JobApplicationUseCase;
import com.kscold.blog.shared.web.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/admin/job-applications")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class JobApplicationController {
    private final JobApplicationUseCase jobs;

    @GetMapping
    public ResponseEntity<ApiResponse<Page<JobApplicationResponse>>> list(
            @AuthenticationPrincipal String ownerId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "100") int size) {
        var entries = jobs.list(ownerId, page, size).map(JobApplicationResponse::from);
        return reply(HttpStatus.OK, entries);
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<JobApplicationResponse>> get(
            @AuthenticationPrincipal String ownerId, @PathVariable String id) {
        return reply(HttpStatus.OK, JobApplicationResponse.from(jobs.get(ownerId, id)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<JobApplicationResponse>> create(
            @AuthenticationPrincipal String ownerId, @Valid @RequestBody SaveJobRequest request) {
        return reply(
                HttpStatus.CREATED,
                JobApplicationResponse.from(jobs.create(request.toCommand(ownerId))));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<JobApplicationResponse>> update(
            @AuthenticationPrincipal String ownerId,
            @PathVariable String id,
            @Valid @RequestBody SaveJobRequest request) {
        return reply(
                HttpStatus.OK,
                JobApplicationResponse.from(jobs.update(id, request.toCommand(ownerId))));
    }

    private static <T> ResponseEntity<ApiResponse<T>> reply(HttpStatus status, T data) {
        return ResponseEntity.status(status)
                .header(HttpHeaders.CACHE_CONTROL, "private, no-store")
                .header(HttpHeaders.PRAGMA, "no-cache")
                .header("X-Robots-Tag", "noindex, nofollow, noarchive")
                .body(ApiResponse.success(data));
    }
}
