package com.kscold.blog.shortlink.application.dto;

/** 짧은 주소 방문 한 번의 입력. 원문 식별자는 서비스 안에서 바로 해시·분류하고 저장하지 않는다. */
public record ShortLinkVisitCommand(
        String code,
        String clientAddress,
        String userAgent,
        String referrer,
        String acceptLanguage,
        boolean isHeadRequest) {}
