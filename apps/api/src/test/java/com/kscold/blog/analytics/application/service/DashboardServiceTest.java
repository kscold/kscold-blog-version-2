package com.kscold.blog.analytics.application.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.kscold.blog.analytics.application.dto.response.DashboardSummaryResponse;
import com.kscold.blog.analytics.domain.port.out.DashboardStatsRepository;
import com.kscold.blog.analytics.domain.port.out.DashboardStatsRepository.ChatTotals;
import org.junit.jupiter.api.Test;
import org.springframework.dao.QueryTimeoutException;

class DashboardServiceTest {
    private final DashboardStatsRepository stats = mock(DashboardStatsRepository.class);
    private final DashboardService dashboard = new DashboardService(stats);

    @Test
    void 관리_화면과_같은_범위의_집계만_반환한다() {
        when(stats.countCategories()).thenReturn(1L);
        when(stats.countTags()).thenReturn(2L);
        when(stats.countFeeds()).thenReturn(3L);
        when(stats.countVaultNotes()).thenReturn(4L);
        when(stats.countPendingAccess()).thenReturn(5L);
        when(stats.countPendingAdminNight()).thenReturn(6L);
        when(stats.countUnsettledInLatest(30)).thenReturn(7L);
        when(stats.chatTotals()).thenReturn(new ChatTotals(8L, 9L));

        assertThat(dashboard.summary())
                .isEqualTo(new DashboardSummaryResponse(1L, 2L, 3L, 4L, 5L, 6L, 7L, 30, 8L, 9L));
    }

    @Test
    void 조회_실패를_0건과_구분하고_다른_집계를_계속한다() {
        when(stats.chatTotals()).thenThrow(new QueryTimeoutException("test"));
        when(stats.countPendingAccess()).thenThrow(new QueryTimeoutException("test"));
        when(stats.countPendingAdminNight()).thenReturn(4L);

        assertThat(dashboard.summary())
                .isEqualTo(
                        new DashboardSummaryResponse(0L, 0L, 0L, 0L, null, 4L, 0L, 30, null, null));
    }
}
