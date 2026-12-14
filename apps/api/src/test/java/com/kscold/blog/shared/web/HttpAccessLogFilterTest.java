package com.kscold.blog.shared.web;

import static org.assertj.core.api.Assertions.*;

import ch.qos.logback.classic.Logger;
import ch.qos.logback.classic.spi.ILoggingEvent;
import ch.qos.logback.core.read.ListAppender;
import com.kscold.blog.shared.web.ratelimit.TrustedProxyClientAddress;
import java.nio.charset.StandardCharsets;
import org.junit.jupiter.api.*;
import org.slf4j.LoggerFactory;
import org.springframework.mock.web.*;
import org.springframework.web.servlet.HandlerMapping;

class HttpAccessLogFilterTest {
    private final HttpAccessLogFilter filter =
            new HttpAccessLogFilter(new TrustedProxyClientAddress("127.0.0.1"));
    private final Logger logger = (Logger) LoggerFactory.getLogger(HttpAccessLogFilter.class);
    private final ListAppender<ILoggingEvent> appender = new ListAppender<>();
    private final MockHttpServletResponse response = new MockHttpServletResponse();

    @BeforeEach
    void before() {
        appender.start();
        logger.addAppender(appender);
    }

    @AfterEach
    void after() {
        logger.detachAppender(appender);
        appender.stop();
    }

    private String line(int n) {
        String line = appender.list.get(n).getFormattedMessage();
        assertThat(line).doesNotContain("\n", "\r");
        assertThat(RequestLogSanitizer.JSON.readTree(line).get("service").asString())
                .isEqualTo("blog-api");
        return line;
    }

    @Test
    void masksJsonValuesWithoutChangingTheRequest() throws Exception {
        var req = new MockHttpServletRequest("POST", "/api/example");
        req.setContentType("application/json;charset=UTF-8");
        req.addHeader("X-Real-IP", "::ffff:203.0.113.10");
        req.addHeader("X-Forwarded-For", "198.51.100.1");
        req.addHeader("X-Request-Id", "safe.1234");
        req.addHeader("Authorization", "Bearer never-print");
        req.addHeader("User-Agent", "before\nnext");
        req.setQueryString("pass%77ord=hidden&size=12&session_id=forbidden");
        byte[] input =
                """
        {"title":"hi","password":"x","email":"a@b.c","nested":[{"private_key":"sensitive","content":"private post","other":"unknown"}]}
        """
                        .getBytes(StandardCharsets.UTF_8);
        req.setContent(input);
        filter.doFilter(
                req,
                response,
                (r, s) -> {
                    assertThat(r.getInputStream().readAllBytes()).isEqualTo(input);
                    r.setAttribute("blog.access.userId", "u1");
                    r.setAttribute(HandlerMapping.BEST_MATCHING_PATTERN_ATTRIBUTE, "/example");
                });
        assertThat(response.getHeader("X-Request-Id")).isEqualTo("safe.1234");
        assertThat(appender.list).hasSize(1);
        assertThat(line(0))
                .contains(
                        "203.0.113.10",
                        "x-real-ip",
                        "safe.1234",
                        "size=12",
                        "\"password\":\"***\"",
                        "\"title\":\"hi\"",
                        "[12자]",
                        "\"userId\":\"u1\"",
                        "\"auth\":\"bearer\"",
                        RequestLogSanitizer.fingerprint("a@b.c"))
                .doesNotContain(
                        "a@b.c",
                        "never-print",
                        "hidden",
                        "forbidden",
                        "sensitive",
                        "private post",
                        "unknown",
                        "198.51.100.1");
    }

    @Test
    void hidesFormCredentialsAndPrivateFields() throws Exception {
        var req = new MockHttpServletRequest("POST", "/api/example");
        req.setContentType("application/x-www-form-urlencoded");
        req.setContent("password=hidden&title=hi".getBytes(StandardCharsets.UTF_8));
        req.addParameter("password", "hidden");
        req.addParameter("title", "hi");
        filter.doFilter(
                req,
                response,
                (r, s) ->
                        r.setAttribute(HandlerMapping.BEST_MATCHING_PATTERN_ATTRIBUTE, "/example"));
        assertThat(line(0))
                .contains("\"title\":\"hi\"", "\"password\":\"***\"")
                .doesNotContain("hidden");
    }

    @Test
    void logsMultipartSizeWithoutFileNameOrContents() throws Exception {
        var req = new MockHttpServletRequest("POST", "/api/upload");
        req.setContentType("multipart/form-data; boundary=example");
        req.addPart(new MockPart("file", "private.jpg", new byte[] {1, 2, 3}));
        filter.doFilter(
                req,
                response,
                (r, s) ->
                        r.setAttribute(HandlerMapping.BEST_MATCHING_PATTERN_ATTRIBUTE, "/upload"));
        assertThat(line(0)).contains("\"size\":3").doesNotContain("private.jpg");
    }

    @Test
    void logsFailedLoginWithKeysOnly() throws Exception {
        var req = new MockHttpServletRequest("POST", "/api/auth/login");
        req.addHeader("X-Request-Id", "not valid");
        req.setContentType("application/json");
        req.setContent(
                "{\"email\":\"example@domain.com\",\"password\":\"hidden\",\"title\":\"not-for-logs\"}"
                        .getBytes(StandardCharsets.UTF_8));
        filter.doFilter(
                req,
                response,
                (r, s) -> {
                    r.getInputStream().readAllBytes();
                    response.setStatus(401);
                });
        assertThat(response.getHeader("X-Request-Id")).matches("[a-z0-9-]{36}");
        assertThat(appender.list).hasSize(2);
        assertThat(line(0))
                .contains("auth_failure", RequestLogSanitizer.fingerprint("example@domain.com"))
                .doesNotContain("example@domain.com", "hidden");
        assertThat(line(1))
                .contains(
                        "http_request",
                        "\"level\":\"warn\"",
                        "\"body\":[\"email\",\"password\",\"title\"]")
                .doesNotContain("example@domain.com", "hidden", "not-for-logs");
    }

    @Test
    void ignoresOnlySuccessfulHealthAndStaticRequests() throws Exception {
        filter.doFilter(new MockHttpServletRequest("GET", "/api/health"), response, (r, s) -> {});
        filter.doFilter(
                new MockHttpServletRequest("GET", "/api/uploads/test"),
                response,
                (r, s) -> response.setStatus(404));
        assertThat(appender.list).hasSize(1);
        assertThat(line(0)).contains("\"status\":404", "\"level\":\"warn\"");
    }

    @Test
    void untrustedHeadersCannotSplitLimitKeys() throws Exception {
        var req = new MockHttpServletRequest("POST", "/api/auth/login");
        req.setRemoteAddr("192.0.2.30");
        req.addHeader("X-Real-IP", "198.51.100.1");
        req.addHeader("X-Forwarded-For", "198.51.100.2");
        filter.doFilter(
                req,
                response,
                (r, s) -> {
                    r.setAttribute("blog.access.limitKey", "ip");
                    response.setStatus(429);
                });
        assertThat(appender.list).hasSize(2);
        assertThat(line(0))
                .contains("rate_limited", "\"keyType\":\"ip\"", "192.0.2.30", "socket")
                .doesNotContain("198.51.100");
        assertThat(line(1)).contains("http_request", "\"status\":429");
    }

    @Test
    void asyncLogsOnceOnCompletion() throws Exception {
        var req = new MockHttpServletRequest("GET", "/api/stream");
        req.setAsyncSupported(true);
        filter.doFilter(req, response, (r, s) -> r.startAsync(r, s));
        assertThat(appender.list).isEmpty();
        response.setStatus(503);
        req.getAsyncContext().complete();
        assertThat(appender.list).hasSize(1);
        assertThat(line(0)).contains("\"status\":503", "\"level\":\"error\"");
    }

    @Test
    void disconnectDoesNotSwallowException() {
        var req = new MockHttpServletRequest("GET", "/api/stream");
        assertThatThrownBy(
                        () ->
                                filter.doFilter(
                                        req,
                                        response,
                                        (r, s) -> {
                                            throw new java.io.EOFException("hidden");
                                        }))
                .isInstanceOf(java.io.EOFException.class);
        assertThat(line(0)).contains("\"status\":499", "\"aborted\":true").doesNotContain("hidden");
    }
}
