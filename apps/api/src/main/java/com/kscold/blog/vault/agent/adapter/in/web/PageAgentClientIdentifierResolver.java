package com.kscold.blog.vault.agent.adapter.in.web;

import com.kscold.blog.shared.security.OneWayIdentifierHasher;
import com.kscold.blog.shared.web.ratelimit.TrustedProxyClientAddress;
import com.kscold.blog.vault.agent.config.VaultAgentProperties;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.stereotype.Component;

/** 비용 제한은 브라우저 정보가 아닌 검증된 연결 IP만 해시하며 미설정 프록시는 신뢰하지 않는다. */
@Component
public class PageAgentClientIdentifierResolver {

    private final TrustedProxyClientAddress addresses;

    public PageAgentClientIdentifierResolver(VaultAgentProperties properties) {
        String configured = properties.getPageChatTrustedProxyAddresses();
        if (configured != null
                && (configured.contains("/")
                        || configured.length() > 2048
                        || configured.split(",", -1).length > 32
                        || configured.endsWith(","))) {
            throw new IllegalArgumentException("페이지 Agent 프록시 설정이 유효하지 않습니다.");
        }
        addresses = new TrustedProxyClientAddress(configured);
    }

    public String resolve(HttpServletRequest request) {
        return OneWayIdentifierHasher.hash("page-agent:" + addresses.resolve(request));
    }
}
