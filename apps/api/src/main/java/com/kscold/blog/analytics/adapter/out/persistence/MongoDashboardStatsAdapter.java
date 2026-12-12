package com.kscold.blog.analytics.adapter.out.persistence;

import static org.springframework.data.domain.Sort.Direction.DESC;
import static org.springframework.data.mongodb.core.aggregation.Aggregation.*;
import static org.springframework.data.mongodb.core.query.Criteria.where;
import static org.springframework.data.mongodb.core.query.Query.query;

import com.kscold.blog.adminnight.domain.model.AdminNightRequest;
import com.kscold.blog.analytics.domain.port.out.DashboardStatsRepository;
import com.kscold.blog.blog.domain.model.AccessRequest;
import com.kscold.blog.blog.domain.model.Category;
import com.kscold.blog.blog.domain.model.Tag;
import com.kscold.blog.chat.domain.model.ChatMessage;
import com.kscold.blog.social.domain.model.Feed;
import com.kscold.blog.stackshare.domain.model.StackShareSettlement;
import com.kscold.blog.vault.domain.model.VaultNote;
import lombok.RequiredArgsConstructor;
import org.bson.Document;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Repository;

/** 대시보드에서 원문이나 사용자 정보를 가져오지 않는 조회 전용 집계. */
@Repository
@RequiredArgsConstructor
public class MongoDashboardStatsAdapter implements DashboardStatsRepository {
    private final MongoTemplate mongo;

    @Override
    public long countCategories() {
        return mongo.count(new Query(), Category.class);
    }

    @Override
    public long countTags() {
        return mongo.count(new Query(), Tag.class);
    }

    @Override
    public long countFeeds() {
        return mongo.count(new Query(), Feed.class);
    }

    @Override
    public long countVaultNotes() {
        return mongo.count(new Query(), VaultNote.class);
    }

    @Override
    public long countPendingAccess() {
        return mongo.count(
                query(where("status").is(AccessRequest.Status.PENDING)), AccessRequest.class);
    }

    @Override
    public long countPendingAdminNight() {
        return mongo.count(
                query(where("status").is(AdminNightRequest.Status.PENDING)),
                AdminNightRequest.class);
    }

    @Override
    public long countUnsettledInLatest(int recent) {
        var pipeline =
                newAggregation(
                        sort(DESC, "createdAt"),
                        limit(recent),
                        match(
                                where("status")
                                        .is(StackShareSettlement.Status.SENT.name())
                                        .and("settledAt")
                                        .is(null)),
                        count().as("unsettled"));
        Document result =
                mongo.aggregate(pipeline, StackShareSettlement.class, Document.class)
                        .getUniqueMappedResult();
        return result == null ? 0 : result.get("unsettled", Number.class).longValue();
    }

    @Override
    public ChatTotals chatTotals() {
        var pipeline =
                newAggregation(
                        match(where("type").is(ChatMessage.MessageType.TEXT.name())),
                        group("roomId").count().as("messageCount"),
                        group().count().as("rooms").sum("messageCount").as("messages"));
        ChatTotals result =
                mongo.aggregate(pipeline, ChatMessage.class, ChatTotals.class)
                        .getUniqueMappedResult();
        return result == null ? new ChatTotals(0, 0) : result;
    }
}
