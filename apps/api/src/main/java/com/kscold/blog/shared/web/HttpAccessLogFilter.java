package com.kscold.blog.shared.web;

import static com.kscold.blog.shared.web.RequestLogSanitizer.*;

import com.kscold.blog.shared.web.ratelimit.TrustedProxyClientAddress;
import jakarta.servlet.*;
import jakarta.servlet.http.*;
import java.io.IOException;
import java.time.Instant;
import java.util.*;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.regex.Pattern;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import org.springframework.web.servlet.HandlerMapping;
import org.springframework.web.util.ContentCachingRequestWrapper;

@Slf4j
@Component
@Order(-105)
@RequiredArgsConstructor
public class HttpAccessLogFilter extends OncePerRequestFilter {
    private static final String REQUEST_ID = "X-Request-Id";
    private static final Pattern SAFE_ID = Pattern.compile("[A-Za-z0-9._-]{8,64}");
    private static final Set<String> WRITES = Set.of("POST", "PUT", "PATCH", "DELETE");
    private static final List<String> QUIET =
            List.of("/health", "/actuator", "/uploads", "/favicon.ico", "/_next/static");
    private static final int CAPTURE = 8192;
    private final TrustedProxyClientAddress addresses;

    @Override
    protected void doFilterInternal(
            HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String candidate = request.getHeader(REQUEST_ID);
        String id =
                candidate != null && SAFE_ID.matcher(candidate).matches()
                        ? candidate
                        : UUID.randomUUID().toString();
        response.setHeader(REQUEST_ID, id);
        String type =
                Optional.ofNullable(request.getContentType())
                        .orElse("")
                        .split(";", 2)[0]
                        .strip()
                        .toLowerCase(Locale.ROOT);
        boolean json = type.equals("application/json") || type.endsWith("+json");
        HttpServletRequest wrapped =
                json
                                && WRITES.contains(request.getMethod())
                                && request.getContentLengthLong() <= CAPTURE
                        ? new ContentCachingRequestWrapper(request, CAPTURE + 1)
                        : request;
        var audit = new Audit(wrapped, response, id, type);
        try {
            chain.doFilter(wrapped, response);
        } catch (IOException | ServletException | RuntimeException | Error error) {
            audit.failure = error;
            throw error;
        } finally {
            if (wrapped.isAsyncStarted()) {
                try {
                    wrapped.getAsyncContext().addListener(audit);
                } catch (IllegalStateException completed) {
                    audit.finish();
                }
            } else audit.finish();
        }
    }

    private final class Audit implements AsyncListener {
        final HttpServletRequest req;
        final HttpServletResponse res;
        final String id;
        final String type;
        final long start = System.nanoTime();
        final AtomicBoolean done = new AtomicBoolean();
        volatile Throwable failure;
        volatile boolean timeout;

        Audit(HttpServletRequest req, HttpServletResponse res, String id, String type) {
            this.req = req;
            this.res = res;
            this.id = id;
            this.type = type;
        }

        public void onStartAsync(AsyncEvent event) {
            event.getAsyncContext().addListener(this);
        }

        public void onTimeout(AsyncEvent event) {
            timeout = true;
        }

        public void onError(AsyncEvent event) {
            failure = event.getThrowable();
        }

        public void onComplete(AsyncEvent event) {
            finish();
        }

        void finish() {
            if (!done.compareAndSet(false, true)) return;
            try {
                record();
            } catch (RuntimeException ignored) {
                log.warn(
                        "{\"event\":\"log_failure\",\"service\":\"blog-api\",\"level\":\"warn\",\"requestId\":\"{}\"}",
                        id);
            }
        }

        void record() {
            String path = req.getRequestURI().split(";", 2)[0];
            String relative = path.startsWith("/api/") ? path.substring(4) : path;
            boolean aborted = disconnected(failure);
            int status =
                    aborted
                            ? 499
                            : failure != null && res.getStatus() < 400
                                    ? 500
                                    : timeout && res.getStatus() < 400 ? 503 : res.getStatus();
            if (status < 400
                    && QUIET.stream()
                            .anyMatch(p -> relative.equals(p) || relative.startsWith(p + "/")))
                return;
            var address = addresses.identify(req);
            Object pattern = req.getAttribute(HandlerMapping.BEST_MATCHING_PATTERN_ATTRIBUTE);
            String route = pattern == null ? null : req.getContextPath() + pattern;
            var row = new LinkedHashMap<String, Object>();
            row.put("timestamp", Instant.now().toString());
            row.put("service", "blog-api");
            row.put("requestId", id);
            row.put("ip", address.ip());
            row.put("ipSource", address.source());
            row.put("ua", clean(req.getHeader("User-Agent"), 256));
            row.put("route", route);
            row.put("status", status);

            boolean keysOnly =
                    relative.startsWith("/auth/")
                            || relative.contains("password")
                            || relative.startsWith("/admin/")
                            || relative.startsWith("/vault/")
                            || relative.startsWith("/documents")
                            || relative.startsWith("/posts")
                            || relative.startsWith("/payments")
                            || relative.startsWith("/stack-share")
                            || (route != null
                                    && (route.contains("/auth/") || route.contains("password")));
            Object input = readInput(req, type);
            if (status == 429) {
                var limit = new LinkedHashMap<>(row);
                limit.put(
                        "keyType",
                        Objects.requireNonNullElse(
                                req.getAttribute("blog.access.limitKey"), "endpoint"));
                write(limit, "rate_limited", status);
            } else if (status >= 400
                    && status < 500
                    && relative.equals("/auth/login")
                    && req.getMethod().equals("POST")) {
                var login = new LinkedHashMap<>(row);
                if (input instanceof Map<?, ?> map && map.get("email") instanceof String email)
                    login.put("subjectFingerprint", fingerprint(email));
                login.put("reason", status == 400 ? "invalid_request" : "login_rejected");
                write(login, "auth_failure", status);
            }
            row.put("method", clean(req.getMethod(), 32));
            row.put(
                    "path",
                    clean(route != null && route.contains("{username}") ? route : path, 1024));
            row.put("durationMs", (System.nanoTime() - start) / 1_000_000);
            String query = query(req.getQueryString());
            if (query != null) row.put("query", query);
            if (aborted) row.put("aborted", true);
            Object user = req.getAttribute("blog.access.userId");
            row.put("authenticated", user != null);
            if (user != null) row.put("userId", user);
            row.put("auth", auth(req));
            if (input != null) row.put("body", body(input, keysOnly));
            if (status >= 500)
                row.put(
                        "error",
                        Map.of(
                                "type",
                                failure == null
                                        ? "HTTP" + status
                                        : failure.getClass().getSimpleName(),
                                "message",
                                timeout ? "Request timed out" : "Request failed"));
            write(row, "http_request", status);
        }
    }

    private static void write(Map<String, Object> row, String event, int status) {
        row.put("event", event);
        row.put("level", status >= 500 ? "error" : status >= 400 ? "warn" : "info");
        String line = JSON.writeValueAsString(row);
        if (status >= 500) log.error(line);
        else if (status >= 400) log.warn(line);
        else log.info(line);
    }

    private static Object readInput(HttpServletRequest req, String type) {
        if (!WRITES.contains(req.getMethod())) return null;
        try {
            if (req instanceof ContentCachingRequestWrapper cache) {
                byte[] bytes = cache.getContentAsByteArray();
                if (bytes.length == 0
                        || bytes.length > CAPTURE
                        || req.getContentLengthLong() > bytes.length) return null;
                return JSON.readValue(bytes, Object.class);
            }
            if (req.getAttribute(HandlerMapping.BEST_MATCHING_PATTERN_ATTRIBUTE) == null)
                return null;
            if (type.equals("application/x-www-form-urlencoded")
                    && req.getContentLengthLong() >= 0
                    && req.getContentLengthLong() <= CAPTURE) {
                var fields = new LinkedHashMap<String, String>();
                req.getParameterMap()
                        .forEach(
                                (k, v) -> {
                                    if (v.length > 0) fields.put(k, v[0]);
                                });
                return fields;
            }
            if (type.equals("multipart/form-data")) {
                var fields = new LinkedHashMap<String, Object>();
                for (Part part : req.getParts()) {
                    if (fields.size() >= 20) break;
                    fields.put(part.getName(), Map.of("size", part.getSize()));
                }
                return fields;
            }
        } catch (Exception ignored) {
            /* 해석할 수 없는 본문은 기록하지 않는다. */
        }
        return null;
    }

    private static String auth(HttpServletRequest req) {
        String authorization = req.getHeader("Authorization");
        if (authorization != null && authorization.startsWith("Bearer ")) return "bearer";
        var cookies = req.getCookies();
        if (cookies != null)
            for (var cookie : cookies) if ("auth-token".equals(cookie.getName())) return "cookie";
        return "none";
    }

    private static boolean disconnected(Throwable error) {
        for (int depth = 0; error != null && depth < 8; depth++, error = error.getCause()) {
            if (error instanceof org.apache.catalina.connector.ClientAbortException
                    || error instanceof java.io.EOFException
                    || error instanceof java.net.SocketException
                            && ("Broken pipe".equals(error.getMessage())
                                    || "Connection reset".equals(error.getMessage()))) return true;
        }
        return false;
    }
}
