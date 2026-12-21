package com.kscold.blog.shared.domain.event;

import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;

/** 공개 페이지 방문 한 번. visitorHash는 내보내지 않고 하루 첫 방문 판별에만 쓴다. */
public record PageVisitedEvent(
        String eventId, String path, String visitorHash, boolean isLoggedIn, Instant visitedAt)
        implements DomainEvent {

    @Override
    public LocalDateTime occurredAt() {
        return LocalDateTime.ofInstant(visitedAt, ZoneId.of("Asia/Seoul"));
    }
}
