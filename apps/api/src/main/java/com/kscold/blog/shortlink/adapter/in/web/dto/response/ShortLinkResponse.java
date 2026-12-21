package com.kscold.blog.shortlink.adapter.in.web.dto.response;

import com.kscold.blog.shortlink.application.dto.ShortLinkSummary;
import java.time.Instant;
import java.time.LocalDateTime;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ShortLinkResponse {

    private String id;
    private String code;
    private String label;
    private String destinationUrl;
    private String source;
    private String campaign;
    private boolean active;
    private LocalDateTime createdAt;
    private long totalClicks;
    private long clicksLast7Days;
    private long clicksLast30Days;
    private long uniqueVisitorDaysLast30Days;
    private Instant lastClickedAt;

    public static ShortLinkResponse from(ShortLinkSummary summary) {
        var link = summary.link();
        var stats = summary.stats();
        return ShortLinkResponse.builder()
                .id(link.getId())
                .code(link.getCode())
                .label(link.getLabel())
                .destinationUrl(link.getDestinationUrl())
                .source(link.getSource())
                .campaign(link.getCampaign())
                .active(link.isActive())
                .createdAt(link.getCreatedAt())
                .totalClicks(stats.totalClicks())
                .clicksLast7Days(stats.clicksLast7Days())
                .clicksLast30Days(stats.clicksLast30Days())
                .uniqueVisitorDaysLast30Days(stats.uniqueVisitorDaysLast30Days())
                .lastClickedAt(stats.lastClickedAt())
                .build();
    }
}
