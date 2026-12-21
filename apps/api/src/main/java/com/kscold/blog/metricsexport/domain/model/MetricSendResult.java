package com.kscold.blog.metricsexport.domain.model;

import java.time.Duration;

/** 묶음 하나를 보낸 결과. 다음 행동(끝·버림·다시·쉬기)을 수신 규격에 맞춰 정한다. */
public record MetricSendResult(Outcome outcome, Duration pause, String detail) {

    public enum Outcome {
        ACCEPTED,
        DROP,
        RETRY,
        PAUSE
    }

    public static MetricSendResult accepted() {
        return new MetricSendResult(Outcome.ACCEPTED, Duration.ZERO, "");
    }

    public static MetricSendResult drop(String detail) {
        return new MetricSendResult(Outcome.DROP, Duration.ZERO, detail);
    }

    public static MetricSendResult retry(String detail) {
        return new MetricSendResult(Outcome.RETRY, Duration.ZERO, detail);
    }

    public static MetricSendResult pause(Duration pause, String detail) {
        return new MetricSendResult(Outcome.PAUSE, pause, detail);
    }
}
