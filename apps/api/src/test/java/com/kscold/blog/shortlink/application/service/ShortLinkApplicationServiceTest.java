package com.kscold.blog.shortlink.application.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.kscold.blog.exception.InvalidRequestException;
import com.kscold.blog.shortlink.application.dto.SaveShortLinkCommand;
import com.kscold.blog.shortlink.application.dto.ShortLinkVisitCommand;
import com.kscold.blog.shortlink.domain.model.ShortLink;
import com.kscold.blog.shortlink.domain.model.ShortLinkAnalytics;
import com.kscold.blog.shortlink.domain.model.ShortLinkClick;
import com.kscold.blog.shortlink.domain.model.ShortLinkStats;
import com.kscold.blog.shortlink.domain.port.out.ShortLinkClickRepository;
import com.kscold.blog.shortlink.domain.port.out.ShortLinkRepository;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class ShortLinkApplicationServiceTest {

    private static final String PHONE_BROWSER =
            "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15"
                    + " Instagram 350.0";

    private final Map<String, ShortLink> links = new HashMap<>();
    private final List<ShortLinkClick> clicks = new ArrayList<>();
    private final List<Object> events = new ArrayList<>();
    private ShortLinkApplicationService service;

    @BeforeEach
    void setUp() {
        ShortLinkRepository linkRepository =
                new ShortLinkRepository() {
                    public Optional<ShortLink> findByCode(String code) {
                        return Optional.ofNullable(links.get(code));
                    }

                    public Optional<ShortLink> findById(String id) {
                        return Optional.empty();
                    }

                    public List<ShortLink> findAll() {
                        return List.copyOf(links.values());
                    }

                    public ShortLink save(ShortLink link) {
                        links.put(link.getCode(), link);
                        return link;
                    }
                };
        ShortLinkClickRepository clickRepository =
                new ShortLinkClickRepository() {
                    public void save(ShortLinkClick click) {
                        clicks.add(click);
                    }

                    public Map<String, ShortLinkStats> aggregateByCode(Instant now) {
                        return Map.of();
                    }

                    public ShortLinkAnalytics analyze(String code, Instant from, Instant to) {
                        return new ShortLinkAnalytics(
                                0, 0, List.of(), List.of(), List.of(), List.of(), List.of(),
                                List.of(), List.of(), List.of(), List.of());
                    }
                };
        service =
                new ShortLinkApplicationService(
                        linkRepository,
                        clickRepository,
                        new VisitorDayHasher(),
                        new ShortLinkAnalyticsService(clickRepository),
                        events::add);
        service.save(
                new SaveShortLinkCommand(
                        "sw-yt", "유튜브", "https://www.roblox.com/games/1", "youtube", null, true));
    }

    @Test
    void 사람이_누르면_목적지를_주고_해시만_남긴다() {
        var destination =
                service.visit(
                        new ShortLinkVisitCommand(
                                "SW-YT",
                                "203.0.113.7",
                                PHONE_BROWSER,
                                "https://www.youtube.com/watch?v=x",
                                "ko-KR,ko;q=0.9",
                                false));

        assertThat(destination).contains("https://www.roblox.com/games/1");
        assertThat(clicks)
                .singleElement()
                .satisfies(
                        click -> {
                            assertThat(click.getSource()).isEqualTo("youtube");
                            assertThat(click.getReferrerHost()).isEqualTo("www.youtube.com");
                            assertThat(click.getDeviceType()).isEqualTo("mobile");
                            assertThat(click.getOs()).isEqualTo("iOS");
                            assertThat(click.getBrowser()).isEqualTo("Instagram 앱");
                            assertThat(click.getLanguage()).isEqualTo("ko");
                            assertThat(click.getVisitorDayHash())
                                    .hasSize(64)
                                    .doesNotContain("203.0.113.7");
                        });
    }

    @Test
    void 크롤러와_HEAD_요청은_이동만_하고_세지_않는다() {
        service.visit(
                new ShortLinkVisitCommand(
                        "sw-yt", "1.1.1.1", "facebookexternalhit/1.1", null, null, false));
        service.visit(
                new ShortLinkVisitCommand("sw-yt", "1.1.1.1", PHONE_BROWSER, null, null, true));

        assertThat(clicks).isEmpty();
        assertThat(events).isEmpty();
    }

    @Test
    void 꺼진_코드와_없는_코드는_목적지가_없다() {
        links.get("sw-yt").setActive(false);

        assertThat(
                        service.visit(
                                new ShortLinkVisitCommand(
                                        "sw-yt", "1.1.1.1", PHONE_BROWSER, null, null, false)))
                .isEmpty();
        assertThat(
                        service.visit(
                                new ShortLinkVisitCommand(
                                        "../x", "1.1.1.1", PHONE_BROWSER, null, null, false)))
                .isEmpty();
    }

    @Test
    void 목적지는_https나_내부_경로만_받는다() {
        assertThatThrownBy(
                        () ->
                                service.save(
                                        new SaveShortLinkCommand(
                                                "bad",
                                                "x",
                                                "javascript:alert(1)",
                                                "x",
                                                null,
                                                true)))
                .isInstanceOf(InvalidRequestException.class);
        assertThatThrownBy(
                        () ->
                                service.save(
                                        new SaveShortLinkCommand(
                                                "bad", "x", "//evil.example", "x", null, true)))
                .isInstanceOf(InvalidRequestException.class);
    }

    @Test
    void 분석은_클릭_없는_날도_0으로_채운다() {
        var analytics = service.getAnalytics(null, 7);

        assertThat(analytics.daily()).hasSize(7).allMatch(point -> point.clicks() == 0);
    }

    @Test
    void 분석_기간은_365일을_넘을_수_없다() {
        assertThatThrownBy(() -> service.getAnalytics(null, 366))
                .isInstanceOf(InvalidRequestException.class);
    }
}
