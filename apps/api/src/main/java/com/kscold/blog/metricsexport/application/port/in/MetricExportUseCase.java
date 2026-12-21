package com.kscold.blog.metricsexport.application.port.in;

import com.kscold.blog.shared.domain.event.PageVisitedEvent;
import com.kscold.blog.shared.domain.event.ShortLinkClickedEvent;

public interface MetricExportUseCase {

    void recordShortLinkClick(ShortLinkClickedEvent event);

    void recordPageView(PageVisitedEvent event);

    /** 쌓인 이벤트를 묶어 보낸다. 스케줄러가 1분마다 부른다. */
    void flush();
}
