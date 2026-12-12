package com.kscold.blog.analytics.adapter.in.web;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import com.kscold.blog.analytics.application.dto.response.DashboardSummaryResponse;
import com.kscold.blog.analytics.application.port.in.DashboardUseCase;
import com.kscold.blog.support.TestJson;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Import;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.context.junit.jupiter.SpringJUnitConfig;

@SpringJUnitConfig(DashboardControllerTest.Config.class)
class DashboardControllerTest {
    @Configuration
    @EnableMethodSecurity
    @Import(DashboardController.class)
    static class Config {}

    @MockitoBean private DashboardUseCase dashboard;
    @Autowired private DashboardController controller;

    @Test
    @WithMockUser(roles = "USER")
    void 일반_계정은_집계에_접근하지_못한다() {
        assertThatThrownBy(controller::summary).isInstanceOf(AccessDeniedException.class);
        verifyNoInteractions(dashboard);
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void 관리자에게_저장_금지_헤더와_숫자만_보낸다() {
        when(dashboard.summary())
                .thenReturn(new DashboardSummaryResponse(1L, 2L, 3L, 4L, 5L, 6L, 7L, 30, 8L, 9L));
        var response = controller.summary();
        assertThat(response.getHeaders().getCacheControl()).contains("no-store");
        var summary = TestJson.mapper().valueToTree(response.getBody()).path("data");
        assertThat(summary.size()).isEqualTo(10);
        for (var number : summary) assertThat(number.isIntegralNumber()).isTrue();
    }
}
