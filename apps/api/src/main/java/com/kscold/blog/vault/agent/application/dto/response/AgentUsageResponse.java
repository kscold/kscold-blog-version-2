package com.kscold.blog.vault.agent.application.dto.response;

import java.util.List;

public record AgentUsageResponse(
        long sessions,
        long inputTokens,
        long outputTokens,
        long answerCalls,
        long suggestionCalls,
        List<Day> daily) {
    public record Day(
            String date,
            long questions,
            long memberQuestions,
            long answers,
            long citedAnswers,
            Long tokens) {}
}
