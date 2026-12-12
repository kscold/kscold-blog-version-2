package com.kscold.blog.analytics.domain.port.out;

public interface DashboardStatsRepository {
    long countCategories();

    long countTags();

    long countFeeds();

    long countVaultNotes();

    long countPendingAccess();

    long countPendingAdminNight();

    long countUnsettledInLatest(int limit);

    ChatTotals chatTotals();

    record ChatTotals(long rooms, long messages) {}
}
