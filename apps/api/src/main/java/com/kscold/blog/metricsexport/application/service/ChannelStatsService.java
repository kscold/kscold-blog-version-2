package com.kscold.blog.metricsexport.application.service;

import com.kscold.blog.metricsexport.application.port.in.ChannelStatsUseCase;
import com.kscold.blog.metricsexport.domain.model.MetricEvent;
import com.kscold.blog.metricsexport.domain.model.MetricSendResult;
import com.kscold.blog.metricsexport.domain.port.out.ChannelStatsSource;
import com.kscold.blog.metricsexport.domain.port.out.MetricEventSender;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

/** 채널마다 따로 읽어서 하나가 실패해도 나머지는 보낸다. 같은 시간대 재실행은 id가 같아 가독에서 한 번만 저장된다. */
@Slf4j
@Service
@RequiredArgsConstructor
public class ChannelStatsService implements ChannelStatsUseCase {

    private static final ZoneId KOREA = ZoneId.of("Asia/Seoul");

    private final List<ChannelStatsSource> sources;
    private final MetricEventSender sender;

    @Override
    public synchronized int collectAndSend() {
        if (!sender.isConfigured()) return 0;
        OffsetDateTime hour = OffsetDateTime.now(KOREA).truncatedTo(ChronoUnit.HOURS);
        List<MetricEvent> events = new ArrayList<>();
        for (ChannelStatsSource source : sources) {
            if (!source.isConfigured()) continue;
            try {
                events.addAll(source.collect(hour));
            } catch (RuntimeException exception) {
                log.warn("채널 지표 수집 실패: {} ({})", source.platform(), exception.getMessage());
            }
        }
        int sent = 0;
        for (int start = 0; start < events.size(); start += MetricExportService.BATCH_SIZE) {
            List<MetricEvent> batch =
                    events.subList(
                            start, Math.min(events.size(), start + MetricExportService.BATCH_SIZE));
            MetricSendResult result = sendWithRetry(batch);
            if (result.outcome() == MetricSendResult.Outcome.ACCEPTED) {
                sent += batch.size();
            } else {
                log.warn("채널 지표 {}건 전송 실패: {}", batch.size(), result.detail());
            }
        }
        log.info("채널 지표 {}건 전송", sent);
        return sent;
    }

    private MetricSendResult sendWithRetry(List<MetricEvent> batch) {
        MetricSendResult result = MetricSendResult.retry("보내지 않음");
        for (int attempt = 1; attempt <= MetricExportService.MAX_ATTEMPTS; attempt++) {
            result = sender.send(batch);
            if (result.outcome() != MetricSendResult.Outcome.RETRY) return result;
        }
        return result;
    }
}
