package com.kscold.blog.documents.application.dto;

import com.kscold.blog.documents.domain.model.JobApplication;

public record SaveJobCommand(String ownerId, Long version, JobApplication.Entry entry) {}
