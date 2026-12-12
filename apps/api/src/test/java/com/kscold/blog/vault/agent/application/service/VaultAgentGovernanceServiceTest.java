package com.kscold.blog.vault.agent.application.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;

import java.time.Instant;
import java.time.LocalDate;
import java.util.Date;
import org.bson.Document;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Query;

class VaultAgentGovernanceServiceTest {
    private static final String COLLECTION = "vault_agent_runs";
    private final MongoTemplate mongo = mock(MongoTemplate.class);
    private final VaultAgentGovernanceService service = new VaultAgentGovernanceService(mongo);

    @Test
    void 한국시간_자정으로_조회하고_전체_건수에는_페이지_제한을_적용하지_않는다() {
        service.getRuns(PageRequest.of(1, 8), LocalDate.of(2027, 1, 1));
        var listing = ArgumentCaptor.forClass(Query.class);
        var count = ArgumentCaptor.forClass(Query.class);
        verify(mongo).find(listing.capture(), eq(Document.class), eq(COLLECTION));
        verify(mongo).count(count.capture(), eq(COLLECTION));
        var filter =
                new Document(
                        "createdAt",
                        new Document("$gte", Date.from(Instant.parse("2026-12-31T15:00:00Z")))
                                .append("$lt", Date.from(Instant.parse("2027-01-01T15:00:00Z"))));
        assertThat(listing.getValue().getQueryObject()).isEqualTo(filter);
        assertThat(count.getValue().getQueryObject()).isEqualTo(filter);
        assertThat(count.getValue().getSkip()).isZero();
        assertThat(count.getValue().getLimit()).isZero();
    }

    @Test
    void 날짜_선택이_없으면_기존처럼_전체를_조회한다() {
        service.getRuns(PageRequest.of(0, 8), null);
        var listing = ArgumentCaptor.forClass(Query.class);
        verify(mongo).find(listing.capture(), eq(Document.class), eq(COLLECTION));
        assertThat(listing.getValue().getQueryObject()).isEmpty();
    }
}
