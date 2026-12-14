package com.kscold.blog.shared.web.ratelimit;

import jakarta.servlet.http.HttpServletRequest;
import java.net.InetAddress;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/** 허용한 프록시에서만 IP 헤더를 읽는다. */
@org.springframework.stereotype.Component
public final class TrustedProxyClientAddress {

    public record Address(String ip, String source) {}

    @org.springframework.beans.factory.annotation.Autowired
    public TrustedProxyClientAddress(ApiRateLimitProperties properties) {
        this(properties.getTrustedProxies());
    }

    private static final int MAX_FORWARDED_LENGTH = 1024;
    private static final int MAX_FORWARDED_ENTRIES = 8;

    private final List<AddressRange> trustedProxies;

    public TrustedProxyClientAddress(String configured) {
        this.trustedProxies = parseRanges(configured);
    }

    public String resolve(HttpServletRequest request) {
        return identify(request).ip();
    }

    public Address identify(HttpServletRequest request) {
        InetAddress remote = parseLiteral(request.getRemoteAddr());
        if (remote == null) return new Address("unknown", "socket");
        if (isTrusted(remote)) {
            var headers = Collections.list(request.getHeaders("X-Real-IP"));
            if (headers.size() == 1) {
                var real = parseLiteral(headers.getFirst().trim());
                if (real != null) return new Address(real.getHostAddress(), "x-real-ip");
            } else if (headers.isEmpty()) {
                // 이전 프록시는 X-Real-IP 없이 전달 체인만 보낸다.
                InetAddress forwarded = forwardedClient(request);
                if (forwarded != null) return new Address(forwarded.getHostAddress(), "forwarded");
            }
        }
        return new Address(remote.getHostAddress(), "socket");
    }

    private InetAddress forwardedClient(HttpServletRequest request) {
        List<String> headers = Collections.list(request.getHeaders("X-Forwarded-For"));
        if (headers.size() != 1 || headers.getFirst().length() > MAX_FORWARDED_LENGTH) {
            return null;
        }
        String[] entries = headers.getFirst().split(",", -1);
        if (entries.length > MAX_FORWARDED_ENTRIES) {
            return null;
        }
        for (int index = entries.length - 1; index >= 0; index--) {
            InetAddress address = parseLiteral(entries[index].trim());
            if (address == null) {
                return null;
            }
            if (!isTrusted(address)) {
                return address;
            }
        }
        return null;
    }

    private boolean isTrusted(InetAddress address) {
        return trustedProxies.stream().anyMatch(range -> range.contains(address));
    }

    private static List<AddressRange> parseRanges(String configured) {
        List<AddressRange> ranges = new ArrayList<>();
        if (configured == null || configured.isBlank()) {
            return List.of();
        }
        for (String entry : configured.split(",")) {
            ranges.add(AddressRange.parse(entry.trim()));
        }
        return List.copyOf(ranges);
    }

    /** IP 리터럴만 받는다. 호스트명은 DNS 조회를 일으키므로 거른다. */
    static InetAddress parseLiteral(String value) {
        if (value == null || value.isEmpty() || value.length() > 64) {
            return null;
        }
        boolean isIpv4 = value.matches("[0-9]{1,3}(?:\\.[0-9]{1,3}){3}");
        boolean isIpv6 = value.contains(":") && value.matches("[0-9a-fA-F:.]+");
        if (!isIpv4 && !isIpv6) {
            return null;
        }
        try {
            return InetAddress.ofLiteral(value);
        } catch (IllegalArgumentException exception) {
            return null;
        }
    }

    private record AddressRange(byte[] network, int prefixLength) {

        static AddressRange parse(String cidr) {
            String[] parts = cidr.split("/", 2);
            InetAddress address = parseLiteral(parts[0]);
            if (address == null) {
                throw new IllegalArgumentException("api.rate-limit.trusted-proxies 값이 올바르지 않습니다.");
            }
            int maxPrefix = address.getAddress().length * 8;
            int prefix = parts.length == 2 ? Integer.parseInt(parts[1]) : maxPrefix;
            if (prefix < 0 || prefix > maxPrefix) {
                throw new IllegalArgumentException("api.rate-limit.trusted-proxies 값이 올바르지 않습니다.");
            }
            return new AddressRange(address.getAddress(), prefix);
        }

        boolean contains(InetAddress candidate) {
            byte[] bytes = candidate.getAddress();
            if (bytes.length != network.length) {
                return false;
            }
            int fullBytes = prefixLength / 8;
            for (int index = 0; index < fullBytes; index++) {
                if (bytes[index] != network[index]) {
                    return false;
                }
            }
            int remainingBits = prefixLength % 8;
            if (remainingBits == 0) {
                return true;
            }
            int mask = 0xFF << (8 - remainingBits);
            return (bytes[fullBytes] & mask) == (network[fullBytes] & mask);
        }
    }
}
