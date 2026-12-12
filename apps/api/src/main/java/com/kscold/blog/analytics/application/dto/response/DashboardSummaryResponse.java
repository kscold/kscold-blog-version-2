package com.kscold.blog.analytics.application.dto.response;

import org.jspecify.annotations.Nullable;

/** 숫자가 없으면 조회 실패, 0이면 조회에 성공했지만 해당 항목이 없다. */
public record DashboardSummaryResponse(
        @Nullable Long categories,
        @Nullable Long tags,
        @Nullable Long feeds,
        @Nullable Long vaultNotes,
        @Nullable Long accessRequests,
        @Nullable Long adminNightRequests,
        @Nullable Long unsettled,
        int settlementLimit,
        @Nullable Long chatRooms,
        @Nullable Long messages) {}
