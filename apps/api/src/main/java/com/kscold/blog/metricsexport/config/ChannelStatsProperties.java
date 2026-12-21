package com.kscold.blog.metricsexport.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

/** 홍보 채널 지표 수집 설정. 키가 비어 있는 채널은 건너뛴다. 키는 운영 env에만 둔다. */
@Getter
@Setter
@Component
@ConfigurationProperties(prefix = "channel-stats")
public class ChannelStatsProperties {

    private String youtubeApiKey = "";
    private String youtubeHandle = "";
    private String robloxUniverseId = "";

    public boolean hasYoutube() {
        return hasText(youtubeApiKey) && hasText(youtubeHandle);
    }

    public boolean hasRoblox() {
        return hasText(robloxUniverseId) && robloxUniverseId.chars().allMatch(Character::isDigit);
    }

    private static boolean hasText(String value) {
        return value != null && !value.isBlank();
    }
}
