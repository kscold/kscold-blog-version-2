package com.kscold.blog.analytics.adapter.in.web;

import com.kscold.blog.analytics.adapter.in.web.dto.request.PageVisitRequest;
import com.kscold.blog.analytics.application.port.in.PageVisitUseCase;
import com.kscold.blog.analytics.application.service.PageExistenceChecker;
import com.kscold.blog.analytics.domain.model.DailyStat;
import com.kscold.blog.analytics.domain.model.PathStat;
import com.kscold.blog.analytics.domain.model.VisitEntry;
import com.kscold.blog.identity.application.port.in.UserQueryPort;
import com.kscold.blog.shared.security.AuthenticatedPrincipalPolicy;
import com.kscold.blog.shared.web.ApiResponse;
import com.kscold.blog.shared.web.ClientIdentifierResolver;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
public class AnalyticsController {

    private final PageVisitUseCase pageVisitService;
    private final PageExistenceChecker pageExistenceChecker;
    private final ClientIdentifierResolver clientIdentifierResolver;
    private final UserQueryPort userQueryPort;

    /** 프론트에서 페이지 방문 시 호출 (인증 불필요) - 실존 페이지만 집계 */
    @PostMapping("/analytics/page-visit")
    public ResponseEntity<ApiResponse<Void>> trackPageVisit(
            @Valid @RequestBody PageVisitRequest body,
            @AuthenticationPrincipal String userId,
            HttpServletRequest request) {
        String normalized = normalize(body.getPath());
        if (!pageExistenceChecker.exists(normalized)) {
            return ResponseEntity.ok(ApiResponse.success(null));
        }

        String clientIdentifier = clientIdentifierResolver.resolve(request);
        String resolvedUserId = resolveUserId(userId);
        String username = resolveUsername(resolvedUserId);
        pageVisitService.record(body.getPath(), clientIdentifier, resolvedUserId, username);
        return ResponseEntity.ok(ApiResponse.success(null));
    }

    /** 어드민: path별 TOP 방문 */
    @GetMapping("/admin/analytics/top-paths")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<PathStat>>> topPaths(
            @RequestParam(defaultValue = "7") int days,
            @RequestParam(defaultValue = "20") int limit) {
        return ResponseEntity.ok(ApiResponse.success(pageVisitService.topPaths(days, limit)));
    }

    /** 어드민: 일별 방문 추이 */
    @GetMapping("/admin/analytics/daily-visits")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<DailyStat>>> dailyVisits(
            @RequestParam(defaultValue = "30") int days) {
        return ResponseEntity.ok(ApiResponse.success(pageVisitService.dailyVisits(days)));
    }

    /**
     * 어드민: 최근 방문 히스토리.
     *
     * @param path 선택적 경로 필터
     * @param loggedInOnly 로그인 유저만 필터링 (기본 true)
     */
    @GetMapping("/admin/analytics/visit-history")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<VisitEntry>>> visitHistory(
            @RequestParam(required = false) String path,
            @RequestParam(defaultValue = "true") boolean loggedInOnly,
            @RequestParam(defaultValue = "50") int limit) {
        return ResponseEntity.ok(
                ApiResponse.success(pageVisitService.recentVisits(path, loggedInOnly, limit)));
    }

    private String resolveUserId(String raw) {
        // 같은 이름의 경로 정규화 메서드에 가려지지 않게 정책 클래스를 직접 부른다.
        return AuthenticatedPrincipalPolicy.normalize(raw);
    }

    private String resolveUsername(String userId) {
        if (userId == null) return null;
        try {
            return userQueryPort.getUserById(userId).displayName();
        } catch (Exception e) {
            return null;
        }
    }

    private String normalize(String path) {
        if (path == null) return "/";
        int q = path.indexOf('?');
        String p = q >= 0 ? path.substring(0, q) : path;
        return p.isEmpty() ? "/" : p;
    }
}
