package com.kscold.blog.shortlink.domain.model;

import java.util.List;

/** 기간 하나의 클릭 분석. 날짜·시간은 한국 시간 기준이다. 순방문은 하루 단위 해시를 날짜별로 센 합이라 같은 사람이 이틀 오면 2로 센다. */
public record ShortLinkAnalytics(
        long totalClicks,
        long uniqueVisitors,
        List<DailyPoint> daily,
        List<Bucket> bySource,
        List<Bucket> byCode,
        List<Bucket> byReferrer,
        List<Bucket> byDevice,
        List<Bucket> byOs,
        List<Bucket> byBrowser,
        List<Bucket> byLanguage,
        List<Bucket> byHour) {

    public record DailyPoint(String date, long clicks, long uniqueVisitors) {}

    public record Bucket(String key, long clicks) {}
}
