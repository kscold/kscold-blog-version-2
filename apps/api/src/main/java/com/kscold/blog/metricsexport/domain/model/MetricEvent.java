package com.kscold.blog.metricsexport.domain.model;

import java.time.OffsetDateTime;
import java.util.Map;

/** 가독 지표 웹훅으로 보내는 이벤트 하나. data는 평평한 문자열·숫자·불리언만 담는다. */
public record MetricEvent(String event, String id, OffsetDateTime ts, Map<String, Object> data) {}
