package com.kscold.blog.analytics.adapter.in.web;

import com.kscold.blog.analytics.application.dto.response.DashboardSummaryResponse;
import com.kscold.blog.analytics.application.port.in.DashboardUseCase;
import com.kscold.blog.shared.web.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
public class DashboardController {
    private final DashboardUseCase dashboard;

    @GetMapping("/admin/dashboard/summary")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<DashboardSummaryResponse>> summary() {
        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(ApiResponse.success(dashboard.summary()));
    }
}
