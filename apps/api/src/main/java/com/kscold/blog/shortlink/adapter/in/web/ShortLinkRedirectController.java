package com.kscold.blog.shortlink.adapter.in.web;

import com.kscold.blog.shared.web.ratelimit.TrustedProxyClientAddress;
import com.kscold.blog.shortlink.application.dto.ShortLinkVisitCommand;
import com.kscold.blog.shortlink.application.port.in.ShortLinkUseCase;
import jakarta.servlet.http.HttpServletRequest;
import java.net.URI;
import lombok.RequiredArgsConstructor;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestMethod;
import org.springframework.web.bind.annotation.RestController;

/** 짧은 주소(/go/{code})를 목적지로 302 이동시킨다. 없는 코드는 블로그 첫 화면으로 보낸다. */
@RestController
@RequiredArgsConstructor
public class ShortLinkRedirectController {

    private static final String FALLBACK_PATH = "/";

    private final ShortLinkUseCase useCase;
    private final TrustedProxyClientAddress clientAddress;

    @RequestMapping(
            value = "/go/{code}",
            method = {RequestMethod.GET, RequestMethod.HEAD})
    public ResponseEntity<Void> redirect(@PathVariable String code, HttpServletRequest request) {
        var command =
                new ShortLinkVisitCommand(
                        code,
                        clientAddress.resolve(request),
                        request.getHeader(HttpHeaders.USER_AGENT),
                        request.getHeader(HttpHeaders.REFERER),
                        request.getHeader(HttpHeaders.ACCEPT_LANGUAGE),
                        "HEAD".equals(request.getMethod()));
        String destination = useCase.visit(command).orElse(FALLBACK_PATH);
        return ResponseEntity.status(HttpStatus.FOUND)
                .location(URI.create(destination))
                .cacheControl(CacheControl.noStore())
                .build();
    }
}
