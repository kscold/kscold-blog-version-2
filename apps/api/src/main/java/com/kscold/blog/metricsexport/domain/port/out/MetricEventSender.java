package com.kscold.blog.metricsexport.domain.port.out;

import com.kscold.blog.metricsexport.domain.model.MetricEvent;
import com.kscold.blog.metricsexport.domain.model.MetricSendResult;
import java.util.List;

public interface MetricEventSender {

    boolean isConfigured();

    /** 최대 100건 묶음 하나를 보낸다. */
    MetricSendResult send(List<MetricEvent> events);
}
