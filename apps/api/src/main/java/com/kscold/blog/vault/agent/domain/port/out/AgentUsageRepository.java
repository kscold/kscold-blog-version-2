package com.kscold.blog.vault.agent.domain.port.out;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Map;

public interface AgentUsageRepository {
    ZoneId SEOUL = ZoneId.of("Asia/Seoul");

    Usage findBetween(LocalDate start, LocalDate endExclusive);

    record Usage(long sessions, Map<String, Messages> messages, Map<String, Tokens> tokens) {}

    record Messages(long questions, long members, long answers, long cited) {}

    record Tokens(long input, long output, long answers, long suggestions) {}
}
