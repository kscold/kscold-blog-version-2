package com.kscold.blog.metricsexport.adapter.out.external;

import java.time.Duration;
import java.time.OffsetDateTime;
import java.time.format.DateTimeFormatter;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.web.client.RestClient;
import tools.jackson.databind.JsonNode;

/** 바깥 지표 API 호출에 쓰는 공용 도구. */
final class ExternalJson {

    private static final DateTimeFormatter HOUR_KEY = DateTimeFormatter.ofPattern("yyyyMMddHH");

    private ExternalJson() {}

    static RestClient client(RestClient.Builder builder) {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(Duration.ofSeconds(5));
        factory.setReadTimeout(Duration.ofSeconds(15));
        return builder.requestFactory(factory).build();
    }

    static long number(JsonNode node, String field) {
        JsonNode value = node.path(field);
        if (value.isNumber()) return value.asLong();
        try {
            return Long.parseLong(value.asString("0"));
        } catch (NumberFormatException ignored) {
            return 0;
        }
    }

    static String text(JsonNode node, String field, int maxLength) {
        String value = node.path(field).asString("");
        return value.length() > maxLength ? value.substring(0, maxLength) : value;
    }

    static String eventId(String platform, String subject, OffsetDateTime hour) {
        return platform + ":" + subject + ":" + hour.format(HOUR_KEY);
    }
}
