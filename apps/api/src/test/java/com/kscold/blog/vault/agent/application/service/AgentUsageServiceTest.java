package com.kscold.blog.vault.agent.application.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatIllegalArgumentException;

import com.kscold.blog.vault.agent.application.dto.response.AgentUsageResponse;
import com.kscold.blog.vault.agent.application.dto.response.AgentUsageResponse.Day;
import com.kscold.blog.vault.agent.domain.port.out.AgentUsageRepository.Messages;
import com.kscold.blog.vault.agent.domain.port.out.AgentUsageRepository.Tokens;
import com.kscold.blog.vault.agent.domain.port.out.AgentUsageRepository.Usage;
import java.time.LocalDate;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

class AgentUsageServiceTest {
    private static final LocalDate TODAY = LocalDate.of(2027, 1, 1);

    @Test
    void 연도_경계에서_미측정과_0을_구분하고_메시지가_없는_날도_토큰을_합산한다() {
        var messages = Map.of("2026-12-30", new Messages(2, 1, 1, 0));
        var tokens =
                Map.of(
                        "2026-12-31",
                        new Tokens(0, 0, 1, 0),
                        "2027-01-01",
                        new Tokens(130, 25, 1, 1));
        var service = new AgentUsageService((start, end) -> new Usage(2, messages, tokens));
        var days =
                java.util.List.of(
                        new Day("2026-12-30", 2, 1, 1, 0, null),
                        new Day("2026-12-31", 0, 0, 0, 0, 0L),
                        new Day("2027-01-01", 0, 0, 0, 0, 155L));
        assertThat(service.usage(3, TODAY))
                .isEqualTo(new AgentUsageResponse(2, 130, 25, 2, 1, days));
    }

    @ParameterizedTest
    @ValueSource(ints = {1, 7, 30})
    void 오늘을_포함하고_내일을_제외한다(int days) {
        var service =
                new AgentUsageService(
                        (start, end) ->
                                new Usage(
                                        start.equals(TODAY.minusDays(days - 1L))
                                                        && end.equals(TODAY.plusDays(1))
                                                ? 1
                                                : 0,
                                        Map.of(),
                                        Map.of()));
        assertThat(service.usage(days, TODAY).sessions()).isEqualTo(1);
    }

    @ParameterizedTest
    @ValueSource(ints = {-1, 0, 31})
    void 집계기간을_제한한다(int days) {
        var service =
                new AgentUsageService(
                        (start, end) -> {
                            throw new AssertionError();
                        });
        assertThatIllegalArgumentException().isThrownBy(() -> service.usage(days));
    }
}
