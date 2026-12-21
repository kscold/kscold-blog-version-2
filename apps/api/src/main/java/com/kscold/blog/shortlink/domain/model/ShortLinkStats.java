package com.kscold.blog.shortlink.domain.model;

import java.time.Instant;

/** 짧은 주소 하나의 클릭 집계. 순방문은 하루 단위 해시를 날짜별로 센 합이다. */
public record ShortLinkStats(
        String code,
        long totalClicks,
        long clicksLast7Days,
        long clicksLast30Days,
        long uniqueVisitorDaysLast30Days,
        Instant lastClickedAt) {

    public static ShortLinkStats empty(String code) {
        return new ShortLinkStats(code, 0, 0, 0, 0, null);
    }
}
