package com.kscold.blog.shortlink.application.dto;

public record SaveShortLinkCommand(
        String code,
        String label,
        String destinationUrl,
        String source,
        String campaign,
        boolean active) {}
