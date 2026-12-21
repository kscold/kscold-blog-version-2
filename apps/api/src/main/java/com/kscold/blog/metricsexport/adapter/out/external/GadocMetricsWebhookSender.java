package com.kscold.blog.metricsexport.adapter.out.external;

import com.kscold.blog.metricsexport.config.GadocMetricsProperties;
import com.kscold.blog.metricsexport.domain.model.MetricEvent;
import com.kscold.blog.metricsexport.domain.model.MetricSendResult;
import com.kscold.blog.metricsexport.domain.port.out.MetricEventSender;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.time.Duration;
import java.time.format.DateTimeFormatter;
import java.util.HexFormat;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import tools.jackson.databind.ObjectMapper;

/**
 * 가독 지표 수신 웹훅으로 묶음을 보낸다. 본문 바이트 그대로를 HMAC-SHA256 해서 X-GaDoc-Signature에 싣는다. 응답 코드별 처리는 가독 명세
 * (docs/specs/metrics-webhook/spec.md)를 따른다.
 */
@Slf4j
@Component
public class GadocMetricsWebhookSender implements MetricEventSender {

    private static final Duration STATS_DISABLED_PAUSE = Duration.ofMinutes(10);
    private static final Duration DEFAULT_RATE_LIMIT_PAUSE = Duration.ofMinutes(1);

    private final GadocMetricsProperties properties;
    private final ObjectMapper objectMapper;
    private final RestClient restClient;

    public GadocMetricsWebhookSender(
            GadocMetricsProperties properties,
            ObjectMapper objectMapper,
            RestClient.Builder restClientBuilder) {
        this.properties = properties;
        this.objectMapper = objectMapper;
        SimpleClientHttpRequestFactory requestFactory = new SimpleClientHttpRequestFactory();
        requestFactory.setConnectTimeout(Duration.ofSeconds(5));
        requestFactory.setReadTimeout(Duration.ofSeconds(10));
        this.restClient = restClientBuilder.requestFactory(requestFactory).build();
    }

    @Override
    public boolean isConfigured() {
        return properties.isConfigured();
    }

    @Override
    public MetricSendResult send(List<MetricEvent> events) {
        byte[] body = serialize(events);
        try {
            var request =
                    restClient
                            .post()
                            .uri(properties.getWebhookUrl())
                            .contentType(MediaType.APPLICATION_JSON)
                            .body(body);
            if (properties.hasSigningSecret()) {
                request = request.header("X-GaDoc-Signature", "sha256=" + sign(body));
            }
            return request.exchange(
                    (httpRequest, response) ->
                            toResult(
                                    response.getStatusCode(),
                                    response.getHeaders().getFirst("Retry-After")));
        } catch (RestClientException exception) {
            return MetricSendResult.retry("네트워크 오류: " + exception.getClass().getSimpleName());
        }
    }

    static MetricSendResult toResult(HttpStatusCode status, String retryAfter) {
        int code = status.value();
        if (status.is2xxSuccessful()) return MetricSendResult.accepted();
        if (code == 429) return MetricSendResult.pause(retryAfter(retryAfter), "요청 한도(429)");
        if (code == 403) return MetricSendResult.pause(STATS_DISABLED_PAUSE, "통계 소스가 꺼져 있음(403)");
        if (status.is5xxServerError()) return MetricSendResult.retry("가독 서버 오류 " + code);
        // 400·401·404·413 은 다시 보내도 같은 결과라 버린다.
        return MetricSendResult.drop("가독이 거부함 " + code);
    }

    private static Duration retryAfter(String header) {
        try {
            long seconds = Long.parseLong(header == null ? "" : header.trim());
            return seconds > 0 ? Duration.ofSeconds(seconds) : DEFAULT_RATE_LIMIT_PAUSE;
        } catch (NumberFormatException ignored) {
            return DEFAULT_RATE_LIMIT_PAUSE;
        }
    }

    private byte[] serialize(List<MetricEvent> events) {
        List<Map<String, Object>> items =
                events.stream()
                        .map(
                                event -> {
                                    Map<String, Object> item = new LinkedHashMap<>();
                                    item.put("event", event.event());
                                    item.put("id", event.id());
                                    item.put(
                                            "ts",
                                            event.ts()
                                                    .format(
                                                            DateTimeFormatter
                                                                    .ISO_OFFSET_DATE_TIME));
                                    item.put("data", event.data());
                                    return item;
                                })
                        .toList();
        return objectMapper.writeValueAsBytes(Map.of("events", items));
    }

    private String sign(byte[] body) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(
                    new SecretKeySpec(
                            properties.getSigningSecret().getBytes(StandardCharsets.UTF_8),
                            "HmacSHA256"));
            return HexFormat.of().formatHex(mac.doFinal(body));
        } catch (GeneralSecurityException exception) {
            throw new IllegalStateException("HmacSHA256을 쓸 수 없습니다", exception);
        }
    }
}
