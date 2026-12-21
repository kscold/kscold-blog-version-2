package com.kscold.blog.shortlink.application.service;

import com.kscold.blog.exception.ErrorCode;
import com.kscold.blog.exception.InvalidRequestException;
import com.kscold.blog.shared.domain.event.ShortLinkClickedEvent;
import com.kscold.blog.shortlink.application.dto.SaveShortLinkCommand;
import com.kscold.blog.shortlink.application.dto.ShortLinkSummary;
import com.kscold.blog.shortlink.application.dto.ShortLinkVisitCommand;
import com.kscold.blog.shortlink.application.port.in.ShortLinkUseCase;
import com.kscold.blog.shortlink.domain.model.ShortLink;
import com.kscold.blog.shortlink.domain.model.ShortLinkAnalytics;
import com.kscold.blog.shortlink.domain.model.ShortLinkClick;
import com.kscold.blog.shortlink.domain.model.ShortLinkStats;
import com.kscold.blog.shortlink.domain.port.out.ShortLinkClickRepository;
import com.kscold.blog.shortlink.domain.port.out.ShortLinkRepository;
import java.net.URI;
import java.time.Instant;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.regex.Pattern;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class ShortLinkApplicationService implements ShortLinkUseCase {

    private static final Pattern CODE_PATTERN = Pattern.compile("[a-z0-9][a-z0-9-]{0,39}");
    private static final Pattern SOURCE_PATTERN = Pattern.compile("[a-z0-9-]{1,30}");

    private final ShortLinkRepository linkRepository;
    private final ShortLinkClickRepository clickRepository;
    private final VisitorDayHasher visitorDayHasher;
    private final ShortLinkAnalyticsService analyticsService;
    private final ApplicationEventPublisher eventPublisher;

    @Override
    public Optional<String> visit(ShortLinkVisitCommand command) {
        String code = normalizeCode(command.code());
        if (!CODE_PATTERN.matcher(code).matches()) {
            return Optional.empty();
        }
        Optional<ShortLink> link = linkRepository.findByCode(code).filter(ShortLink::isActive);
        link.ifPresent(found -> recordClick(found, command));
        return link.map(ShortLink::getDestinationUrl);
    }

    @Override
    public List<ShortLinkSummary> getSummaries() {
        Map<String, ShortLinkStats> stats = clickRepository.aggregateByCode(Instant.now());
        return linkRepository.findAll().stream()
                .sorted(Comparator.comparing(ShortLink::getCode))
                .map(
                        link ->
                                new ShortLinkSummary(
                                        link,
                                        stats.getOrDefault(
                                                link.getCode(),
                                                ShortLinkStats.empty(link.getCode()))))
                .toList();
    }

    @Override
    public ShortLink save(SaveShortLinkCommand command) {
        String code = normalizeCode(command.code());
        if (!CODE_PATTERN.matcher(code).matches()) {
            throw new InvalidRequestException(
                    ErrorCode.INVALID_INPUT_VALUE, "코드는 영문 소문자·숫자·하이픈 40자 이내로 적어 주세요.");
        }
        String source = command.source().trim().toLowerCase(Locale.ROOT);
        if (!SOURCE_PATTERN.matcher(source).matches()) {
            throw new InvalidRequestException(
                    ErrorCode.INVALID_INPUT_VALUE, "출처는 영문 소문자·숫자·하이픈 30자 이내로 적어 주세요.");
        }
        String destination = validateDestination(command.destinationUrl());
        ShortLink link = linkRepository.findByCode(code).orElseGet(ShortLink::new);
        link.setCode(code);
        link.setLabel(command.label().trim());
        link.setDestinationUrl(destination);
        link.setSource(source);
        link.setCampaign(command.campaign() == null ? null : command.campaign().trim());
        link.setActive(command.active());
        return linkRepository.save(link);
    }

    @Override
    public ShortLinkAnalytics getAnalytics(String code, int days) {
        return analyticsService.analyze(code, days);
    }

    private void recordClick(ShortLink link, ShortLinkVisitCommand command) {
        if (command.isHeadRequest() || CrawlerUserAgentPolicy.isAutomated(command.userAgent())) {
            return;
        }
        var agent = UserAgentClassifier.classify(command.userAgent());
        ShortLinkClick click =
                ShortLinkClick.builder()
                        .code(link.getCode())
                        .source(link.getSource())
                        .visitorDayHash(
                                visitorDayHasher.hash(command.clientAddress(), command.userAgent()))
                        .referrerHost(referrerHost(command.referrer()))
                        .deviceType(agent.deviceType())
                        .os(agent.os())
                        .browser(agent.browser())
                        .language(primaryLanguage(command.acceptLanguage()))
                        .clickedAt(Instant.now())
                        .build();
        try {
            clickRepository.save(click);
            eventPublisher.publishEvent(toEvent(click));
        } catch (RuntimeException exception) {
            // 집계가 실패해도 방문자는 목적지로 보낸다.
            log.warn("짧은 주소 클릭 기록 실패: code={}", link.getCode(), exception);
        }
    }

    private static ShortLinkClickedEvent toEvent(ShortLinkClick click) {
        return new ShortLinkClickedEvent(
                UUID.randomUUID().toString(),
                click.getCode(),
                click.getSource(),
                click.getReferrerHost(),
                click.getDeviceType(),
                click.getOs(),
                click.getBrowser(),
                click.getLanguage(),
                click.getVisitorDayHash(),
                click.getClickedAt());
    }

    private static String normalizeCode(String code) {
        return code == null ? "" : code.trim().toLowerCase(Locale.ROOT);
    }

    /** 외부 주소는 https만, 내부 주소는 / 로 시작하는 경로만 받는다. */
    private static String validateDestination(String raw) {
        String value = raw == null ? "" : raw.trim();
        if (value.startsWith("/") && !value.startsWith("//")) {
            return value;
        }
        try {
            URI uri = URI.create(value);
            if ("https".equals(uri.getScheme()) && uri.getHost() != null) {
                return value;
            }
        } catch (IllegalArgumentException ignored) {
            // 아래에서 같은 안내로 거절한다.
        }
        throw new InvalidRequestException(
                ErrorCode.INVALID_INPUT_VALUE, "목적지는 https:// 주소나 / 로 시작하는 경로만 쓸 수 있습니다.");
    }

    /** Accept-Language 첫 언어의 앞 두 글자만 남긴다(ko, en ...). */
    private static String primaryLanguage(String acceptLanguage) {
        if (acceptLanguage == null || acceptLanguage.isBlank()) return null;
        String first = acceptLanguage.split(",")[0].trim().toLowerCase(Locale.ROOT);
        String code = first.length() >= 2 ? first.substring(0, 2) : first;
        return code.matches("[a-z]{2}") ? code : null;
    }

    /** 리퍼러는 전체 주소 대신 호스트만 남긴다. */
    private static String referrerHost(String referrer) {
        if (referrer == null || referrer.isBlank() || referrer.length() > 2048) {
            return null;
        }
        try {
            String host = URI.create(referrer.trim()).getHost();
            return host == null ? null : host.toLowerCase(Locale.ROOT);
        } catch (IllegalArgumentException ignored) {
            return null;
        }
    }
}
