package com.kscold.blog.shared.web;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.Collections;
import java.util.Map;
import org.junit.jupiter.api.Test;

class RequestLogSanitizerTest {
    @Test
    void usesCommonEmailFingerprint() {
        assertThat(RequestLogSanitizer.fingerprint("  Test@Example.com "))
                .isEqualTo("fp:973dfe463ec8");
    }

    @Test
    void redactsSecretsEvenInNestedLists() {
        var input =
                Map.of(
                        "items",
                        Collections.nCopies(
                                25,
                                Map.of(
                                        "api-key",
                                        "hidden",
                                        "OTP",
                                        "123",
                                        "card_number",
                                        "111",
                                        "phone",
                                        "999",
                                        "name",
                                        "개인정보",
                                        "markdown",
                                        "안녕")));
        String json =
                RequestLogSanitizer.JSON.writeValueAsString(RequestLogSanitizer.body(input, false));
        assertThat(json).doesNotContain("hidden", "123", "111", "999", "개인정보", "안녕");
        assertThat(RequestLogSanitizer.JSON.readTree(json).get("items").size()).isEqualTo(20);
    }

    @Test
    void capsEncodedBytesAndNeverFallsBackToInput() {
        var body = Collections.nCopies(10, Map.of("title", "한".repeat(180)));
        assertThat(RequestLogSanitizer.body(body, false)).isEqualTo("[본문 크기 초과]");
        assertThat(RequestLogSanitizer.query("title=ok&token=%xx")).isEqualTo("***");
        assertThat(RequestLogSanitizer.query("page=1&".repeat(40) + "title=ok&token=hidden"))
                .doesNotContain("hidden");
    }

    @Test
    void authValuesAreNeverWritten() {
        var input = Map.of("email", "private", "password", "hidden", "title", "secret");
        assertThat(RequestLogSanitizer.body(input, true).toString())
                .contains("email", "password", "title")
                .doesNotContain("private", "hidden", "secret");
    }
}
