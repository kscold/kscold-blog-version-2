package com.kscold.blog.analytics.adapter.out.persistence;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.kscold.blog.analytics.domain.port.out.DashboardStatsRepository.ChatTotals;
import com.kscold.blog.chat.domain.model.ChatMessage;
import com.kscold.blog.stackshare.domain.model.StackShareSettlement;
import java.util.List;
import org.bson.Document;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.aggregation.Aggregation;
import org.springframework.data.mongodb.core.aggregation.AggregationResults;

class MongoDashboardStatsAdapterTest {
    private final MongoTemplate mongo = mock(MongoTemplate.class);
    private final MongoDashboardStatsAdapter repository = new MongoDashboardStatsAdapter(mongo);

    @Test
    void 채팅은_텍스트만_세고_내용과_사용자_이름을_조회하지_않는다() {
        when(mongo.aggregate(any(Aggregation.class), eq(ChatMessage.class), eq(ChatTotals.class)))
                .thenReturn(new AggregationResults<>(List.of(), new Document()));
        assertThat(repository.chatTotals()).isEqualTo(new ChatTotals(0, 0));

        var pipeline = ArgumentCaptor.forClass(Aggregation.class);
        verify(mongo).aggregate(pipeline.capture(), eq(ChatMessage.class), eq(ChatTotals.class));
        var steps = pipeline.getValue().toPipeline(Aggregation.DEFAULT_CONTEXT);
        assertThat(steps.getFirst()).isEqualTo(Document.parse("{'$match':{'type':'TEXT'}}"));
        assertThat(steps.toString())
                .contains("$roomId", "$sum")
                .doesNotContain("username", "content", "$sort");
    }

    @Test
    void 먼저_최신_30건을_고른_뒤_입금_확인이_남은_발송만_센다() {
        when(mongo.aggregate(
                        any(Aggregation.class), eq(StackShareSettlement.class), eq(Document.class)))
                .thenReturn(
                        new AggregationResults<>(
                                List.of(new Document("unsettled", 3)), new Document()));
        assertThat(repository.countUnsettledInLatest(30)).isEqualTo(3L);

        var pipeline = ArgumentCaptor.forClass(Aggregation.class);
        verify(mongo)
                .aggregate(pipeline.capture(), eq(StackShareSettlement.class), eq(Document.class));
        var steps = pipeline.getValue().toPipeline(Aggregation.DEFAULT_CONTEXT);
        assertThat(steps.get(0)).isEqualTo(Document.parse("{'$sort':{'createdAt':-1}}"));
        assertThat(steps.get(1).get("$limit", Number.class).longValue()).isEqualTo(30);
        assertThat(steps.get(2))
                .isEqualTo(Document.parse("{'$match':{'status':'SENT','settledAt':null}}"));
    }
}
