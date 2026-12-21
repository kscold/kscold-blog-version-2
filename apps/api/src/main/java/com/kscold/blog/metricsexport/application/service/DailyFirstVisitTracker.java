package com.kscold.blog.metricsexport.application.service;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

/** 오늘(한국 시간) 처음 본 방문자인지 기억한다. 메모리에만 두고 날짜가 바뀌면 비운다. 서버가 다시 뜨면 그날 첫 방문이 한 번 더 셀 수 있다. */
final class DailyFirstVisitTracker {

    private static final ZoneId KOREA = ZoneId.of("Asia/Seoul");
    private static final int MAX_ENTRIES = 200_000;

    private LocalDate day = LocalDate.now(KOREA);
    private Set<String> seen = ConcurrentHashMap.newKeySet();

    synchronized boolean isFirstToday(String stream, String visitorHash) {
        LocalDate today = LocalDate.now(KOREA);
        if (!today.equals(day) || seen.size() >= MAX_ENTRIES) {
            day = today;
            seen = ConcurrentHashMap.newKeySet();
        }
        if (visitorHash == null || visitorHash.isBlank()) return false;
        return seen.add(stream + "|" + visitorHash);
    }
}
