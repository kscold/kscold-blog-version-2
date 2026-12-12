package com.kscold.blog.vault.agent.adapter.in.web;

import com.kscold.blog.shared.web.ApiResponse;
import com.kscold.blog.shared.web.BoundedPageRequestFactory;
import com.kscold.blog.vault.agent.application.dto.response.AgentRunResponse;
import com.kscold.blog.vault.agent.application.dto.response.AgentUsageResponse;
import com.kscold.blog.vault.agent.application.service.AgentUsageService;
import com.kscold.blog.vault.agent.application.service.VaultAgentGovernanceService;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import java.time.LocalDate;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Sort;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/admin/vault/agent")
@PreAuthorize("hasRole('ADMIN')")
public class VaultAgentGovernanceController {

    private final VaultAgentGovernanceService governanceService;
    private final AgentUsageService usageService;

    @GetMapping("/usage")
    public ResponseEntity<ApiResponse<AgentUsageResponse>> usage(
            @RequestParam(defaultValue = "7") @Min(1) @Max(30) int days) {
        return ResponseEntity.ok()
                .cacheControl(org.springframework.http.CacheControl.noStore())
                .body(ApiResponse.success(usageService.usage(days)));
    }

    @GetMapping("/runs")
    public ResponseEntity<ApiResponse<Page<AgentRunResponse>>> getRuns(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
                    LocalDate date) {
        var pageable =
                BoundedPageRequestFactory.of(
                        page, Math.min(size, 50), Sort.by(Sort.Direction.DESC, "createdAt", "_id"));
        return ResponseEntity.ok()
                .cacheControl(org.springframework.http.CacheControl.noStore())
                .body(ApiResponse.success(governanceService.getRuns(pageable, date)));
    }
}
