package com.kscold.blog.metricsexport.adapter.out.external;

import com.kscold.blog.metricsexport.config.ChannelStatsProperties;
import com.kscold.blog.metricsexport.domain.model.MetricEvent;
import com.kscold.blog.metricsexport.domain.port.out.ChannelStatsSource;
import java.time.OffsetDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import tools.jackson.databind.JsonNode;

/** 로블록스 공개 API(키 필요 없음)로 게임 방문수·동시접속·즐겨찾기·추천 수를 읽는다. */
@Component
public class RobloxGameStatsSource implements ChannelStatsSource {

    private final ChannelStatsProperties properties;
    private final RestClient restClient;

    public RobloxGameStatsSource(ChannelStatsProperties properties, RestClient.Builder builder) {
        this.properties = properties;
        this.restClient = ExternalJson.client(builder);
    }

    @Override
    public String platform() {
        return "roblox";
    }

    @Override
    public boolean isConfigured() {
        return properties.hasRoblox();
    }

    @Override
    public List<MetricEvent> collect(OffsetDateTime hour) {
        String universeId = properties.getRobloxUniverseId();
        JsonNode game =
                get("https://games.roblox.com/v1/games?universeIds=" + universeId)
                        .path("data")
                        .path(0);
        if (game.isMissingNode()) return List.of();
        JsonNode votes =
                get("https://games.roblox.com/v1/games/votes?universeIds=" + universeId)
                        .path("data")
                        .path(0);

        Map<String, Object> data = new LinkedHashMap<>();
        data.put("platform", "roblox");
        data.put("universe_id", universeId);
        data.put("name", ExternalJson.text(game, "name", 200));
        data.put("visits", ExternalJson.number(game, "visits"));
        data.put("playing", ExternalJson.number(game, "playing"));
        data.put("favorites", ExternalJson.number(game, "favoritedCount"));
        data.put("up_votes", ExternalJson.number(votes, "upVotes"));
        data.put("down_votes", ExternalJson.number(votes, "downVotes"));
        return List.of(
                new MetricEvent(
                        "game_stats",
                        ExternalJson.eventId("roblox", universeId, hour),
                        hour,
                        data));
    }

    private JsonNode get(String url) {
        return restClient.get().uri(url).retrieve().body(JsonNode.class);
    }
}
