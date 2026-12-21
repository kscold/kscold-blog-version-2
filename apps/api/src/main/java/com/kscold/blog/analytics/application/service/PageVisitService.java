package com.kscold.blog.analytics.application.service;

import com.kscold.blog.analytics.application.port.in.PageVisitUseCase;
import com.kscold.blog.analytics.domain.model.DailyStat;
import com.kscold.blog.analytics.domain.model.PageVisitLog;
import com.kscold.blog.analytics.domain.model.PathStat;
import com.kscold.blog.analytics.domain.model.VisitEntry;
import com.kscold.blog.analytics.domain.port.out.PageVisitLogRepository;
import com.kscold.blog.shared.domain.event.PageVisitedEvent;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import java.util.regex.Pattern;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.jspecify.annotations.Nullable;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

@Slf4j
@Service
@RequiredArgsConstructor
public class PageVisitService implements PageVisitUseCase {

    static final int MAX_ANALYTICS_DAYS = 90;
    static final int MAX_RESULT_LIMIT = 200;

    private final PageVisitLogRepository pageVisitLogRepository;
    private final ApplicationEventPublisher eventPublisher;

    // 실제 서비스 라우트만 허용
    private static final Pattern ALLOWED_PATH =
            Pattern.compile(
                    "^/(?:$"
                            + "|blog(?:/[^/]+(?:/[^/]+)?)?"
                            + "|feed(?:/[^/]+)?"
                            + "|vault(?:/[^/]+)?"
                            + "|info(?:/(?:instructor|pawpong|gole))?"
                            + "|guestbook"
                            + "|admin-night(?:/ai-agent-bloom)?"
                            + "|login(?:/(?:recovery|reset-password))?"
                            + "|privacy"
                            + "|product"
                            + "|profile/[^/]+"
                            + "|tags/[^/]+"
                            + ")$");
    private static final Pattern CONTROL_CHARACTER = Pattern.compile("[\\p{Cntrl}]");

    @Override
    public void record(
            String path,
            @Nullable String clientIdentifier,
            @Nullable String userId,
            @Nullable String username) {
        if (!StringUtils.hasText(path)) return;
        String normalized = normalize(path);
        if (CONTROL_CHARACTER.matcher(normalized).find()
                || !ALLOWED_PATH.matcher(normalized).matches()) {
            log.debug("Rejected page visit");
            return;
        }
        PageVisitLog entry =
                PageVisitLog.builder()
                        .path(normalized)
                        .ipHash(StringUtils.hasText(clientIdentifier) ? clientIdentifier : "anon")
                        .userId(StringUtils.hasText(userId) ? userId : null)
                        .username(StringUtils.hasText(username) ? username : null)
                        .createdAt(Instant.now())
                        .build();
        pageVisitLogRepository.insert(entry);
        eventPublisher.publishEvent(
                new PageVisitedEvent(
                        UUID.randomUUID().toString(),
                        normalized,
                        entry.getIpHash(),
                        entry.getUserId() != null,
                        entry.getCreatedAt()));
    }

    /** 최근 방문 히스토리 (path 필터 가능, 로그인 유저만 or 전체) */
    @Override
    public List<VisitEntry> recentVisits(String path, boolean loggedInOnly, int limit) {
        return pageVisitLogRepository.recentVisits(path, loggedInOnly, normalizeLimit(limit));
    }

    /** 최근 N일 동안 path별 방문수 (내림차순) */
    @Override
    public List<PathStat> topPaths(int days, int limit) {
        return pageVisitLogRepository.topPaths(normalizeDays(days), normalizeLimit(limit));
    }

    /** 최근 N일 일별 방문수 (전체) */
    @Override
    public List<DailyStat> dailyVisits(int days) {
        return pageVisitLogRepository.dailyVisits(normalizeDays(days));
    }

    private int normalizeDays(int days) {
        return Math.min(Math.max(days, 1), MAX_ANALYTICS_DAYS);
    }

    private int normalizeLimit(int limit) {
        return Math.min(Math.max(limit, 1), MAX_RESULT_LIMIT);
    }

    private String normalize(String path) {
        String p = path.trim();
        if (p.length() > 200) p = p.substring(0, 200);
        int q = p.indexOf('?');
        if (q >= 0) p = p.substring(0, q);
        if (p.isEmpty()) p = "/";
        return p;
    }
}
