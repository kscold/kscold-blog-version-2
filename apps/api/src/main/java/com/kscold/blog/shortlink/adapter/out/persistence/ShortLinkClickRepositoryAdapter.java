package com.kscold.blog.shortlink.adapter.out.persistence;

import com.kscold.blog.shortlink.domain.model.ShortLinkAnalytics;
import com.kscold.blog.shortlink.domain.model.ShortLinkClick;
import com.kscold.blog.shortlink.domain.model.ShortLinkStats;
import com.kscold.blog.shortlink.domain.port.out.ShortLinkClickRepository;
import java.time.Duration;
import java.time.Instant;
import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.bson.Document;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.stereotype.Repository;

@Repository
@RequiredArgsConstructor
public class ShortLinkClickRepositoryAdapter implements ShortLinkClickRepository {

    private static final String COLLECTION = "short_link_clicks";

    private final MongoTemplate mongoTemplate;

    @Override
    public void save(ShortLinkClick click) {
        mongoTemplate.insert(click);
    }

    /** 코드별로 전체·7일·30일 클릭과 30일 하루 순방문 합을 한 번의 집계로 구한다. */
    @Override
    public Map<String, ShortLinkStats> aggregateByCode(Instant now) {
        Date since7 = Date.from(now.minus(Duration.ofDays(7)));
        Date since30 = Date.from(now.minus(Duration.ofDays(30)));
        List<Document> pipeline =
                List.of(
                        new Document(
                                "$group",
                                new Document("_id", "$code")
                                        .append("total", new Document("$sum", 1))
                                        .append("last7", countSince(since7))
                                        .append("last30", countSince(since30))
                                        .append("lastClickedAt", new Document("$max", "$clickedAt"))
                                        .append(
                                                "visitors30",
                                                new Document(
                                                        "$addToSet",
                                                        new Document(
                                                                "$cond",
                                                                List.of(
                                                                        new Document(
                                                                                "$gte",
                                                                                List.of(
                                                                                        "$clickedAt",
                                                                                        since30)),
                                                                        "$visitorDayHash",
                                                                        "$$REMOVE"))))));
        Map<String, ShortLinkStats> result = new HashMap<>();
        mongoTemplate
                .getCollection(COLLECTION)
                .aggregate(pipeline)
                .forEach(document -> result.put(document.getString("_id"), toStats(document)));
        return result;
    }

    private static Document countSince(Date since) {
        return new Document(
                "$sum",
                new Document(
                        "$cond",
                        List.of(new Document("$gte", List.of("$clickedAt", since)), 1, 0)));
    }

    private static ShortLinkStats toStats(Document document) {
        Date lastClickedAt = document.getDate("lastClickedAt");
        List<?> visitors = document.getList("visitors30", Object.class);
        return new ShortLinkStats(
                document.getString("_id"),
                document.get("total", Number.class).longValue(),
                document.get("last7", Number.class).longValue(),
                document.get("last30", Number.class).longValue(),
                visitors == null ? 0 : visitors.size(),
                lastClickedAt == null ? null : lastClickedAt.toInstant());
    }

    @Override
    public ShortLinkAnalytics analyze(String code, Instant from, Instant to) {
        Document result =
                mongoTemplate
                        .getCollection(COLLECTION)
                        .aggregate(ShortLinkAnalyticsPipeline.build(code, from, to))
                        .first();
        return ShortLinkAnalyticsPipeline.read(result == null ? new Document() : result);
    }
}
