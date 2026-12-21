package com.kscold.blog.shortlink.adapter.out.persistence;

import com.kscold.blog.shortlink.domain.model.ShortLinkAnalytics;
import com.kscold.blog.shortlink.domain.model.ShortLinkAnalytics.Bucket;
import com.kscold.blog.shortlink.domain.model.ShortLinkAnalytics.DailyPoint;
import java.time.Instant;
import java.util.Date;
import java.util.List;
import org.bson.Document;

/** 분석 화면 한 번에 필요한 모든 묶음을 $facet 한 번으로 구한다. */
final class ShortLinkAnalyticsPipeline {

    private static final String KOREA = "Asia/Seoul";
    private static final int TOP_LIMIT = 12;

    private ShortLinkAnalyticsPipeline() {}

    static List<Document> build(String code, Instant from, Instant to) {
        Document match =
                new Document(
                        "clickedAt",
                        new Document("$gte", Date.from(from)).append("$lt", Date.from(to)));
        if (code != null) match.append("code", code);
        Document facets =
                new Document("totals", totals())
                        .append("daily", daily())
                        .append("bySource", topBy("$source"))
                        .append("byCode", topBy("$code"))
                        .append("byReferrer", topBy("$referrerHost"))
                        .append("byDevice", topBy("$deviceType"))
                        .append("byOs", topBy("$os"))
                        .append("byBrowser", topBy("$browser"))
                        .append("byLanguage", topBy("$language"))
                        .append("byHour", byHour());
        return List.of(new Document("$match", match), new Document("$facet", facets));
    }

    private static List<Document> totals() {
        return List.of(
                new Document(
                        "$group",
                        new Document("_id", null)
                                .append("clicks", new Document("$sum", 1))
                                .append("visitors", new Document("$addToSet", "$visitorDayHash"))),
                new Document(
                        "$project",
                        new Document("clicks", 1).append("visitors", size("$visitors"))));
    }

    private static List<Document> daily() {
        Document day =
                new Document(
                        "$dateToString",
                        new Document("format", "%Y-%m-%d")
                                .append("date", "$clickedAt")
                                .append("timezone", KOREA));
        return List.of(
                new Document(
                        "$group",
                        new Document("_id", day)
                                .append("clicks", new Document("$sum", 1))
                                .append("visitors", new Document("$addToSet", "$visitorDayHash"))),
                new Document(
                        "$project",
                        new Document("clicks", 1).append("visitors", size("$visitors"))),
                new Document("$sort", new Document("_id", 1)));
    }

    private static List<Document> topBy(String field) {
        return List.of(
                new Document(
                        "$group",
                        new Document("_id", new Document("$ifNull", List.of(field, "알 수 없음")))
                                .append("clicks", new Document("$sum", 1))),
                new Document("$sort", new Document("clicks", -1)),
                new Document("$limit", TOP_LIMIT));
    }

    private static List<Document> byHour() {
        Document hour =
                new Document("$hour", new Document("date", "$clickedAt").append("timezone", KOREA));
        return List.of(
                new Document(
                        "$group",
                        new Document("_id", hour).append("clicks", new Document("$sum", 1))),
                new Document("$sort", new Document("_id", 1)));
    }

    private static Document size(String field) {
        return new Document("$size", field);
    }

    static ShortLinkAnalytics read(Document result) {
        List<Document> totals = result.getList("totals", Document.class, List.of());
        Document total = totals.isEmpty() ? new Document() : totals.getFirst();
        return new ShortLinkAnalytics(
                number(total, "clicks"),
                number(total, "visitors"),
                result.getList("daily", Document.class, List.of()).stream()
                        .map(
                                document ->
                                        new DailyPoint(
                                                document.getString("_id"),
                                                number(document, "clicks"),
                                                number(document, "visitors")))
                        .toList(),
                buckets(result, "bySource"),
                buckets(result, "byCode"),
                buckets(result, "byReferrer"),
                buckets(result, "byDevice"),
                buckets(result, "byOs"),
                buckets(result, "byBrowser"),
                buckets(result, "byLanguage"),
                buckets(result, "byHour"));
    }

    private static List<Bucket> buckets(Document result, String name) {
        return result.getList(name, Document.class, List.of()).stream()
                .map(
                        document ->
                                new Bucket(
                                        String.valueOf(document.get("_id")),
                                        number(document, "clicks")))
                .toList();
    }

    private static long number(Document document, String field) {
        Object value = document.get(field);
        return value instanceof Number number ? number.longValue() : 0;
    }
}
