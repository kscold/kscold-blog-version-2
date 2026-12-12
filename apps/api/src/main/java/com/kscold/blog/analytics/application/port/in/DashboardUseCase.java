package com.kscold.blog.analytics.application.port.in;

import com.kscold.blog.analytics.application.dto.response.DashboardSummaryResponse;

public interface DashboardUseCase {
    DashboardSummaryResponse summary();
}
