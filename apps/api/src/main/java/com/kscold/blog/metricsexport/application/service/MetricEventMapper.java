package com.kscold.blog.metricsexport.application.service;

import com.kscold.blog.metricsexport.domain.model.MetricEvent;
import com.kscold.blog.shared.domain.event.PageVisitedEvent;
import com.kscold.blog.shared.domain.event.ShortLinkClickedEvent;
import java.time.Instant;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;

/** 블로그 도메인 이벤트를 가독 지표 이벤트로 바꾼다. 개인정보(해시·IP·사용자 id)는 넣지 않는다. */
final class MetricEventMapper {

    private static final ZoneId KOREA = ZoneId.of("Asia/Seoul");

    private MetricEventMapper() {}

    static MetricEvent shortLinkClick(ShortLinkClickedEvent event, boolean isFirstToday) {
        Map<String, Object> data = new LinkedHashMap<>();
        putText(data, "code", event.code());
        putText(data, "source", event.source());
        putText(data, "referrer_host", event.referrerHost());
        putText(data, "device", event.deviceType());
        putText(data, "os", event.os());
        putText(data, "browser", event.browser());
        putText(data, "lang", event.language());
        data.put("unique_day", isFirstToday);
        return new MetricEvent("short_link_click", event.eventId(), kst(event.clickedAt()), data);
    }

    static MetricEvent pageView(PageVisitedEvent event, boolean isFirstToday) {
        Map<String, Object> data = new LinkedHashMap<>();
        putText(data, "path", event.path());
        data.put("kind", pageKind(event.path()));
        data.put("logged_in", event.isLoggedIn());
        data.put("unique_day", isFirstToday);
        return new MetricEvent("page_view", event.eventId(), kst(event.visitedAt()), data);
    }

    /** 경로 모양으로 화면 종류를 나눈다. 블로그 글은 /blog/분류/글. */
    static String pageKind(String path) {
        if (path == null || path.equals("/")) return "home";
        String[] segments = path.substring(1).split("/");
        String first = segments[0].toLowerCase(Locale.ROOT);
        return switch (first) {
            case "blog" -> segments.length >= 3 ? "post" : "blog_list";
            case "feed" -> segments.length >= 2 ? "feed_post" : "feed";
            case "vault" -> segments.length >= 2 ? "vault_note" : "vault";
            case "tags" -> "tag";
            default -> first;
        };
    }

    private static void putText(Map<String, Object> data, String key, String value) {
        if (value == null || value.isBlank()) return;
        data.put(key, value.length() > 500 ? value.substring(0, 500) : value);
    }

    private static OffsetDateTime kst(Instant instant) {
        return instant.atZone(KOREA).toOffsetDateTime();
    }
}
