package com.kscold.blog.metricsexport.application.service;

import static org.assertj.core.api.Assertions.assertThat;

import com.kscold.blog.metricsexport.domain.model.MetricEvent;
import com.kscold.blog.metricsexport.domain.model.MetricSendResult;
import com.kscold.blog.metricsexport.domain.port.out.ChannelStatsSource;
import com.kscold.blog.metricsexport.domain.port.out.MetricEventSender;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

class ChannelStatsServiceTest {

    private final List<MetricEvent> sent = new ArrayList<>();

    private final MetricEventSender sender =
            new MetricEventSender() {
                public boolean isConfigured() {
                    return true;
                }

                public MetricSendResult send(List<MetricEvent> events) {
                    sent.addAll(events);
                    return MetricSendResult.accepted();
                }
            };

    private static ChannelStatsSource source(String platform, boolean isConfigured, boolean fails) {
        return new ChannelStatsSource() {
            public String platform() {
                return platform;
            }

            public boolean isConfigured() {
                return isConfigured;
            }

            public List<MetricEvent> collect(OffsetDateTime hour) {
                if (fails) throw new IllegalStateException("바깥 API 오류");
                return List.of(
                        new MetricEvent(
                                "channel_stats",
                                platform + ":x:" + hour.getHour(),
                                hour,
                                Map.of("platform", platform)));
            }
        };
    }

    @Test
    void 한_채널이_실패해도_나머지는_보내고_꺼진_채널은_건너뛴다() {
        ChannelStatsService service =
                new ChannelStatsService(
                        List.of(
                                source("youtube", true, true),
                                source("roblox", true, false),
                                source("x", false, false)),
                        sender);

        assertThat(service.collectAndSend()).isEqualTo(1);
        assertThat(sent)
                .singleElement()
                .extracting(MetricEvent::id)
                .asString()
                .startsWith("roblox:x:");
        assertThat(sent.getFirst().ts().getMinute()).isZero();
    }
}
