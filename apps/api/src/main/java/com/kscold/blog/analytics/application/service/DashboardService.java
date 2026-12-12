package com.kscold.blog.analytics.application.service;

import com.kscold.blog.analytics.application.dto.response.DashboardSummaryResponse;
import com.kscold.blog.analytics.application.port.in.DashboardUseCase;
import com.kscold.blog.analytics.domain.port.out.DashboardStatsRepository;
import com.kscold.blog.analytics.domain.port.out.DashboardStatsRepository.ChatTotals;
import java.util.function.Supplier;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.jspecify.annotations.Nullable;
import org.springframework.dao.DataAccessException;
import org.springframework.stereotype.Service;

@Service
@Slf4j
@RequiredArgsConstructor
public class DashboardService implements DashboardUseCase {
    // 정산 관리 목록이 보여 주는 최근 건수와 같은 범위에서만 집계한다.
    private static final int SETTLEMENT_LIMIT = 30;
    private final DashboardStatsRepository stats;

    @Override
    public DashboardSummaryResponse summary() {
        ChatTotals chat = read("chat", stats::chatTotals);
        return new DashboardSummaryResponse(
                read("categories", stats::countCategories),
                read("tags", stats::countTags),
                read("feeds", stats::countFeeds),
                read("vaultNotes", stats::countVaultNotes),
                read("access", stats::countPendingAccess),
                read("adminNight", stats::countPendingAdminNight),
                read("settlements", () -> stats.countUnsettledInLatest(SETTLEMENT_LIMIT)),
                SETTLEMENT_LIMIT,
                chat == null ? null : chat.rooms(),
                chat == null ? null : chat.messages());
    }

    private <T> @Nullable T read(String name, Supplier<T> query) {
        try {
            return query.get();
        } catch (DataAccessException ex) {
            log.warn("대시보드 집계 실패: {} ({})", name, ex.getClass().getSimpleName());
            return null;
        }
    }
}
