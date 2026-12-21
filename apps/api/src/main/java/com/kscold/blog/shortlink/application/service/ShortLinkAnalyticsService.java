package com.kscold.blog.shortlink.application.service;

import com.kscold.blog.exception.ErrorCode;
import com.kscold.blog.exception.InvalidRequestException;
import com.kscold.blog.shortlink.domain.model.ShortLinkAnalytics;
import com.kscold.blog.shortlink.domain.model.ShortLinkAnalytics.DailyPoint;
import com.kscold.blog.shortlink.domain.port.out.ShortLinkClickRepository;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

/** 분석 기간을 한국 날짜로 자르고, 클릭이 없던 날도 0으로 채워 그래프가 끊기지 않게 한다. */
@Component
@RequiredArgsConstructor
class ShortLinkAnalyticsService {

    static final int MAX_DAYS = 365;
    private static final ZoneId KOREA = ZoneId.of("Asia/Seoul");

    private final ShortLinkClickRepository clickRepository;

    ShortLinkAnalytics analyze(String code, int days) {
        if (days < 1 || days > MAX_DAYS) {
            throw new InvalidRequestException(
                    ErrorCode.INVALID_INPUT_VALUE, "기간은 1~365일만 볼 수 있습니다.");
        }
        String normalized =
                code == null || code.isBlank() ? null : code.trim().toLowerCase(Locale.ROOT);
        LocalDate today = LocalDate.now(KOREA);
        LocalDate firstDay = today.minusDays(days - 1L);
        Instant from = firstDay.atStartOfDay(KOREA).toInstant();
        ShortLinkAnalytics raw = clickRepository.analyze(normalized, from, Instant.now());
        return withEmptyDays(raw, firstDay, today);
    }

    private static ShortLinkAnalytics withEmptyDays(
            ShortLinkAnalytics raw, LocalDate firstDay, LocalDate today) {
        Map<String, DailyPoint> byDate =
                raw.daily().stream()
                        .collect(Collectors.toMap(DailyPoint::date, Function.identity()));
        List<DailyPoint> daily = new ArrayList<>();
        for (LocalDate day = firstDay; !day.isAfter(today); day = day.plusDays(1)) {
            String key = day.toString();
            daily.add(byDate.getOrDefault(key, new DailyPoint(key, 0, 0)));
        }
        return new ShortLinkAnalytics(
                raw.totalClicks(),
                raw.uniqueVisitors(),
                List.copyOf(daily),
                raw.bySource(),
                raw.byCode(),
                raw.byReferrer(),
                raw.byDevice(),
                raw.byOs(),
                raw.byBrowser(),
                raw.byLanguage(),
                raw.byHour());
    }
}
