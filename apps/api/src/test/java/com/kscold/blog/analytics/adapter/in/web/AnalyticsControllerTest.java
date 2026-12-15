package com.kscold.blog.analytics.adapter.in.web;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.ArgumentMatchers.isNull;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.kscold.blog.analytics.adapter.in.web.dto.request.PageVisitRequest;
import com.kscold.blog.analytics.application.port.in.PageVisitUseCase;
import com.kscold.blog.analytics.application.service.PageExistenceChecker;
import com.kscold.blog.identity.application.port.in.UserQueryPort;
import com.kscold.blog.shared.web.ClientIdentifierResolver;
import jakarta.servlet.http.HttpServletRequest;
import org.junit.jupiter.api.Test;

class AnalyticsControllerTest {

    private final PageVisitUseCase pageVisitService = mock(PageVisitUseCase.class);
    private final PageExistenceChecker pageExistenceChecker = mock(PageExistenceChecker.class);
    private final ClientIdentifierResolver clientIdentifierResolver =
            mock(ClientIdentifierResolver.class);
    private final UserQueryPort userQueryPort = mock(UserQueryPort.class);
    private final AnalyticsController controller =
            new AnalyticsController(
                    pageVisitService,
                    pageExistenceChecker,
                    clientIdentifierResolver,
                    userQueryPort);

    @Test
    void 비로그인_방문은_사용자를_조회하지_않고_사용자_없음으로_기록한다() {
        PageVisitRequest body = mock(PageVisitRequest.class);
        when(body.getPath()).thenReturn("/blog");
        HttpServletRequest request = mock(HttpServletRequest.class);
        when(pageExistenceChecker.exists(any())).thenReturn(true);
        when(clientIdentifierResolver.resolve(request)).thenReturn("client");

        controller.trackPageVisit(body, "anonymousUser", request);

        verify(userQueryPort, never()).getUserById(any());
        verify(pageVisitService).record(eq("/blog"), eq("client"), isNull(), isNull());
    }
}
