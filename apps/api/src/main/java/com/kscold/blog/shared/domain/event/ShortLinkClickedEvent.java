package com.kscold.blog.shared.domain.event;

import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;

/** 짧은 주소가 사람에게 한 번 눌렸다. 바깥 지표 수집기로 내보낼 때 쓴다. visitorDayHash는 내보내지 않고 하루 첫 방문 판별에만 쓴다. */
public record ShortLinkClickedEvent(
        String eventId,
        String code,
        String source,
        String referrerHost,
        String deviceType,
        String os,
        String browser,
        String language,
        String visitorDayHash,
        Instant clickedAt)
        implements DomainEvent {

    @Override
    public LocalDateTime occurredAt() {
        return LocalDateTime.ofInstant(clickedAt, ZoneId.of("Asia/Seoul"));
    }
}
