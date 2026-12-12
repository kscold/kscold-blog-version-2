package com.kscold.blog.vault.agent.application.service;

import com.kscold.blog.vault.agent.application.dto.response.AgentUsageResponse;
import com.kscold.blog.vault.agent.application.dto.response.AgentUsageResponse.Day;
import com.kscold.blog.vault.agent.domain.port.out.AgentUsageRepository;
import com.kscold.blog.vault.agent.domain.port.out.AgentUsageRepository.Messages;
import com.kscold.blog.vault.agent.domain.port.out.AgentUsageRepository.Usage;
import java.time.LocalDate;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AgentUsageService {
    private static final Messages EMPTY = new Messages(0, 0, 0, 0);
    private final AgentUsageRepository repository;

    public AgentUsageResponse usage(int days) {
        return usage(days, LocalDate.now(AgentUsageRepository.SEOUL));
    }

    AgentUsageResponse usage(int days, LocalDate today) {
        if (days < 1 || days > 30) {
            throw new IllegalArgumentException("집계 기간은 1일부터 30일까지입니다.");
        }
        var start = today.minusDays(days - 1L);
        var end = today.plusDays(1);
        var stats = repository.findBetween(start, end);
        long input = 0, output = 0, answers = 0, suggestions = 0;
        for (var tokens : stats.tokens().values()) {
            input += tokens.input();
            output += tokens.output();
            answers += tokens.answers();
            suggestions += tokens.suggestions();
        }
        var daily = start.datesUntil(end).map(date -> day(date.toString(), stats)).toList();
        return new AgentUsageResponse(stats.sessions(), input, output, answers, suggestions, daily);
    }

    private Day day(String date, Usage stats) {
        var messages = stats.messages().getOrDefault(date, EMPTY);
        var tokens = stats.tokens().get(date);
        // 측정 전이거나 토큰 기록이 빠진 날을 실제 0개와 구분한다.
        Long measured = tokens == null ? null : tokens.input() + tokens.output();
        return new Day(
                date,
                messages.questions(),
                messages.members(),
                messages.answers(),
                messages.cited(),
                measured);
    }
}
