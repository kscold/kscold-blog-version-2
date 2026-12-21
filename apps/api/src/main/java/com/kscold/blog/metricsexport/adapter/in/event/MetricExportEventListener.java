package com.kscold.blog.metricsexport.adapter.in.event;

import com.kscold.blog.metricsexport.application.port.in.MetricExportUseCase;
import com.kscold.blog.shared.domain.event.PageVisitedEvent;
import com.kscold.blog.shared.domain.event.ShortLinkClickedEvent;
import lombok.RequiredArgsConstructor;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/** 블로그 이벤트를 받아 큐에 넣고, 1분마다 가독으로 묶어 보낸다. */
@Component
@RequiredArgsConstructor
public class MetricExportEventListener {

    private final MetricExportUseCase useCase;

    @EventListener
    public void onShortLinkClicked(ShortLinkClickedEvent event) {
        useCase.recordShortLinkClick(event);
    }

    @EventListener
    public void onPageVisited(PageVisitedEvent event) {
        useCase.recordPageView(event);
    }

    @Scheduled(fixedDelayString = "PT1M", initialDelayString = "PT1M")
    public void flush() {
        useCase.flush();
    }
}
