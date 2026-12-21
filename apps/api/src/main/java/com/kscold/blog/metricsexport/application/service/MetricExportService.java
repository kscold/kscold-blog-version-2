package com.kscold.blog.metricsexport.application.service;

import com.kscold.blog.metricsexport.application.port.in.MetricExportUseCase;
import com.kscold.blog.metricsexport.domain.model.MetricEvent;
import com.kscold.blog.metricsexport.domain.model.MetricSendResult;
import com.kscold.blog.metricsexport.domain.port.out.MetricEventSender;
import com.kscold.blog.shared.domain.event.PageVisitedEvent;
import com.kscold.blog.shared.domain.event.ShortLinkClickedEvent;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Deque;
import java.util.List;
import java.util.concurrent.LinkedBlockingDeque;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

/**
 * 이벤트를 메모리에 모았다가 100건씩 묶어 보낸다. 수신 규격대로 5xx·네트워크 오류는 3번까지 다시, 429·403은 쉬었다가, 나머지 거부는 버린다. 큐가 가득 차면 새
 * 이벤트를 버려서 블로그 응답이 느려지지 않게 한다.
 */
@Slf4j
@Service
public class MetricExportService implements MetricExportUseCase {

    static final int BATCH_SIZE = 100;
    static final int MAX_ATTEMPTS = 3;
    static final int QUEUE_CAPACITY = 20_000;

    private final MetricEventSender sender;
    private final Deque<MetricEvent> queue = new LinkedBlockingDeque<>(QUEUE_CAPACITY);
    private final DailyFirstVisitTracker shortLinkVisitors = new DailyFirstVisitTracker();
    private final DailyFirstVisitTracker pageVisitors = new DailyFirstVisitTracker();
    private volatile Instant pausedUntil = Instant.EPOCH;

    public MetricExportService(MetricEventSender sender) {
        this.sender = sender;
    }

    @Override
    public void recordShortLinkClick(ShortLinkClickedEvent event) {
        boolean isFirst = shortLinkVisitors.isFirstToday("short_link", event.visitorDayHash());
        enqueue(MetricEventMapper.shortLinkClick(event, isFirst));
    }

    @Override
    public void recordPageView(PageVisitedEvent event) {
        boolean isFirst = pageVisitors.isFirstToday("page", event.visitorHash());
        enqueue(MetricEventMapper.pageView(event, isFirst));
    }

    @Override
    public synchronized void flush() {
        if (!sender.isConfigured() || Instant.now().isBefore(pausedUntil)) return;
        while (!queue.isEmpty()) {
            List<MetricEvent> batch = takeBatch();
            MetricSendResult result = sendWithRetry(batch);
            switch (result.outcome()) {
                case ACCEPTED -> {}
                case DROP, RETRY -> log.warn("가독 지표 {}건 버림: {}", batch.size(), result.detail());
                case PAUSE -> {
                    pausedUntil = Instant.now().plus(result.pause());
                    batch.reversed().forEach(queue::offerFirst);
                    log.info("가독 지표 전송 잠시 멈춤 {}: {}", result.pause(), result.detail());
                    return;
                }
            }
        }
    }

    int pendingCount() {
        return queue.size();
    }

    private void enqueue(MetricEvent event) {
        if (!sender.isConfigured()) return;
        if (!queue.offerLast(event)) {
            log.debug("가독 지표 큐가 가득 차 이벤트를 버림");
        }
    }

    private List<MetricEvent> takeBatch() {
        List<MetricEvent> batch = new ArrayList<>(BATCH_SIZE);
        while (batch.size() < BATCH_SIZE) {
            MetricEvent event = queue.pollFirst();
            if (event == null) break;
            batch.add(event);
        }
        return batch;
    }

    private MetricSendResult sendWithRetry(List<MetricEvent> batch) {
        MetricSendResult result = MetricSendResult.retry("보내지 않음");
        for (int attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
            result = sender.send(batch);
            if (result.outcome() != MetricSendResult.Outcome.RETRY) return result;
        }
        return result;
    }
}
