package com.kscold.blog.metricsexport.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

/** 가독 지표 수신 웹훅. 주소가 비어 있으면 내보내기를 끈다. 주소와 서명 비밀은 운영 env에만 둔다. */
@Getter
@Setter
@Component
@ConfigurationProperties(prefix = "gadoc.metrics")
public class GadocMetricsProperties {

    private String webhookUrl = "";
    private String signingSecret = "";

    public boolean isConfigured() {
        return webhookUrl != null && webhookUrl.startsWith("https://");
    }

    public boolean hasSigningSecret() {
        return signingSecret != null && !signingSecret.isBlank();
    }
}
