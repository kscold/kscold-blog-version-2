package com.kscold.blog.shortlink.adapter.in.web;

import com.kscold.blog.shared.web.ApiResponse;
import com.kscold.blog.shortlink.adapter.in.web.dto.request.SaveShortLinkRequest;
import com.kscold.blog.shortlink.adapter.in.web.dto.response.ShortLinkResponse;
import com.kscold.blog.shortlink.application.dto.SaveShortLinkCommand;
import com.kscold.blog.shortlink.application.port.in.ShortLinkUseCase;
import com.kscold.blog.shortlink.domain.model.ShortLinkAnalytics;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/admin/short-links")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class AdminShortLinkController {

    private final ShortLinkUseCase useCase;

    @GetMapping
    public ResponseEntity<ApiResponse<List<ShortLinkResponse>>> getLinks() {
        var links = useCase.getSummaries().stream().map(ShortLinkResponse::from).toList();
        return ResponseEntity.ok(ApiResponse.success(links));
    }

    /** 기간·주소별 분석. code를 비우면 모든 주소를 합친다. */
    @GetMapping("/analytics")
    public ResponseEntity<ApiResponse<ShortLinkAnalytics>> getAnalytics(
            @RequestParam(defaultValue = "30") int days,
            @RequestParam(required = false) String code) {
        return ResponseEntity.ok(ApiResponse.success(useCase.getAnalytics(code, days)));
    }

    /** 같은 코드가 있으면 고치고, 없으면 새로 만든다. */
    @PostMapping
    public ResponseEntity<ApiResponse<Void>> saveLink(
            @Valid @RequestBody SaveShortLinkRequest request) {
        useCase.save(
                new SaveShortLinkCommand(
                        request.getCode(),
                        request.getLabel(),
                        request.getDestinationUrl(),
                        request.getSource(),
                        request.getCampaign(),
                        request.isActive()));
        return ResponseEntity.ok(ApiResponse.success(null, "짧은 주소를 저장했습니다."));
    }
}
