package com.kscold.blog.metricsexport.application.service;

import static org.assertj.core.api.Assertions.assertThat;

import com.kscold.blog.metricsexport.domain.model.MetricEvent;
import com.kscold.blog.metricsexport.domain.model.MetricSendResult;
import com.kscold.blog.metricsexport.domain.port.out.MetricEventSender;
import com.kscold.blog.shared.domain.event.PageVisitedEvent;
import com.kscold.blog.shared.domain.event.ShortLinkClickedEvent;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Deque;
import java.util.List;
import org.junit.jupiter.api.Test;

class MetricExportServiceTest {

    private final List<List<MetricEvent>> sent = new ArrayList<>();
    private final Deque<MetricSendResult> results = new ArrayDeque<>();
    private boolean isConfigured = true;

    private final MetricEventSender sender =
            new MetricEventSender() {
                public boolean isConfigured() {
                    return isConfigured;
                }

                public MetricSendResult send(List<MetricEvent> events) {
                    sent.add(List.copyOf(events));
                    return results.isEmpty() ? MetricSendResult.accepted() : results.poll();
                }
            };

    private final MetricExportService service = new MetricExportService(sender);

    private static ShortLinkClickedEvent click(String id, String visitor) {
        return new ShortLinkClickedEvent(
                id,
                "sw-yt",
                "youtube",
                "www.youtube.com",
                "mobile",
                "iOS",
                "Instagram 앱",
                "ko",
                visitor,
                Instant.parse("2026-12-21T03:00:00Z"));
    }

    @Test
    void 클릭은_개인정보_없이_하루_첫_방문만_표시해_보낸다() {
        service.recordShortLinkClick(click("a", "v1"));
        service.recordShortLinkClick(click("b", "v1"));
        service.flush();

        List<MetricEvent> batch = sent.getFirst();
        assertThat(batch).extracting(MetricEvent::event).containsOnly("short_link_click");
        assertThat(batch.get(0).data())
                .containsEntry("unique_day", true)
                .containsEntry("code", "sw-yt");
        assertThat(batch.get(1).data()).containsEntry("unique_day", false);
        assertThat(batch.get(0).data()).doesNotContainKey("visitor").doesNotContainValue("v1");
        assertThat(batch.get(0).ts().toString()).isEqualTo("2026-12-21T12:00+09:00");
    }

    @Test
    void 백건씩_나눠_보낸다() {
        for (int index = 0; index < 250; index++) {
            service.recordPageView(
                    new PageVisitedEvent(
                            "p" + index, "/blog/dev/post", "h" + index, false, Instant.now()));
        }
        service.flush();

        assertThat(sent).extracting(List::size).containsExactly(100, 100, 50);
        assertThat(sent.getFirst().getFirst().data()).containsEntry("kind", "post");
    }

    @Test
    void 서버_오류는_세_번까지_다시_보낸다() {
        results.add(MetricSendResult.retry("500"));
        results.add(MetricSendResult.retry("500"));
        service.recordShortLinkClick(click("a", "v1"));
        service.flush();

        assertThat(sent).hasSize(3);
        assertThat(service.pendingCount()).isZero();
    }

    @Test
    void 한도에_걸리면_묶음을_되돌리고_쉰다() {
        results.add(MetricSendResult.pause(Duration.ofMinutes(5), "429"));
        service.recordShortLinkClick(click("a", "v1"));
        service.flush();
        service.flush();

        assertThat(sent).hasSize(1);
        assertThat(service.pendingCount()).isEqualTo(1);
    }

    @Test
    void 설정이_없으면_모으지도_보내지도_않는다() {
        isConfigured = false;
        service.recordShortLinkClick(click("a", "v1"));
        service.flush();

        assertThat(sent).isEmpty();
        assertThat(service.pendingCount()).isZero();
    }

    @Test
    void 경로로_화면_종류를_나눈다() {
        assertThat(MetricEventMapper.pageKind("/")).isEqualTo("home");
        assertThat(MetricEventMapper.pageKind("/blog")).isEqualTo("blog_list");
        assertThat(MetricEventMapper.pageKind("/blog/dev/hello")).isEqualTo("post");
        assertThat(MetricEventMapper.pageKind("/feed/abc")).isEqualTo("feed_post");
        assertThat(MetricEventMapper.pageKind("/tags/java")).isEqualTo("tag");
    }
}
