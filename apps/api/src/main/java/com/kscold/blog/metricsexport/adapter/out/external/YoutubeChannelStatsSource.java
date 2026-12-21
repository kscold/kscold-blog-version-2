package com.kscold.blog.metricsexport.adapter.out.external;

import com.kscold.blog.metricsexport.config.ChannelStatsProperties;
import com.kscold.blog.metricsexport.domain.model.MetricEvent;
import com.kscold.blog.metricsexport.domain.port.out.ChannelStatsSource;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.util.UriComponentsBuilder;
import tools.jackson.databind.JsonNode;

/** 유튜브 Data API로 채널 통계와 최근 영상 50개의 통계를 읽는다. 한 번에 3회 호출(쿼터 3단위)이라 하루 4번 돌려도 무료 한도(1만)에 한참 못 미친다. */
@Component
public class YoutubeChannelStatsSource implements ChannelStatsSource {

    private static final String API = "https://www.googleapis.com/youtube/v3/";

    private final ChannelStatsProperties properties;
    private final RestClient restClient;

    public YoutubeChannelStatsSource(
            ChannelStatsProperties properties, RestClient.Builder builder) {
        this.properties = properties;
        this.restClient = ExternalJson.client(builder);
    }

    @Override
    public String platform() {
        return "youtube";
    }

    @Override
    public boolean isConfigured() {
        return properties.hasYoutube();
    }

    @Override
    public List<MetricEvent> collect(OffsetDateTime hour) {
        String handle = properties.getYoutubeHandle();
        JsonNode channel =
                get("channels", Map.of("part", "statistics,contentDetails", "forHandle", handle))
                        .path("items")
                        .path(0);
        if (channel.isMissingNode()) return List.of();

        JsonNode stats = channel.path("statistics");
        List<MetricEvent> events = new ArrayList<>();
        Map<String, Object> channelData = new LinkedHashMap<>();
        channelData.put("platform", "youtube");
        channelData.put("account", handle);
        channelData.put("views", ExternalJson.number(stats, "viewCount"));
        channelData.put("followers", ExternalJson.number(stats, "subscriberCount"));
        channelData.put("videos", ExternalJson.number(stats, "videoCount"));
        events.add(
                new MetricEvent(
                        "channel_stats",
                        ExternalJson.eventId("youtube", handle, hour),
                        hour,
                        channelData));

        String uploads =
                channel.path("contentDetails")
                        .path("relatedPlaylists")
                        .path("uploads")
                        .asString("");
        if (uploads.isBlank()) return events;
        List<String> videoIds = new ArrayList<>();
        for (JsonNode item :
                get(
                                "playlistItems",
                                Map.of(
                                        "part",
                                        "contentDetails",
                                        "playlistId",
                                        uploads,
                                        "maxResults",
                                        "50"))
                        .path("items")) {
            String videoId = item.path("contentDetails").path("videoId").asString("");
            if (!videoId.isBlank()) videoIds.add(videoId);
        }
        if (videoIds.isEmpty()) return events;

        for (JsonNode video :
                get(
                                "videos",
                                Map.of(
                                        "part",
                                        "snippet,statistics",
                                        "id",
                                        String.join(",", videoIds)))
                        .path("items")) {
            String videoId = video.path("id").asString("");
            JsonNode videoStats = video.path("statistics");
            Map<String, Object> data = new LinkedHashMap<>();
            data.put("platform", "youtube");
            data.put("account", handle);
            data.put("video_id", videoId);
            data.put("title", ExternalJson.text(video.path("snippet"), "title", 200));
            data.put("views", ExternalJson.number(videoStats, "viewCount"));
            data.put("likes", ExternalJson.number(videoStats, "likeCount"));
            data.put("comments", ExternalJson.number(videoStats, "commentCount"));
            events.add(
                    new MetricEvent(
                            "video_stats",
                            ExternalJson.eventId("youtube", videoId, hour),
                            hour,
                            data));
        }
        return events;
    }

    private JsonNode get(String path, Map<String, String> query) {
        UriComponentsBuilder uri = UriComponentsBuilder.fromUriString(API + path);
        query.forEach(uri::queryParam);
        uri.queryParam("key", properties.getYoutubeApiKey());
        return restClient.get().uri(uri.build().encode().toUri()).retrieve().body(JsonNode.class);
    }
}
