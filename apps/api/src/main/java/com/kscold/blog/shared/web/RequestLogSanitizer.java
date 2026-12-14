package com.kscold.blog.shared.web;

import com.kscold.blog.shared.security.OneWayIdentifierHasher;
import java.net.URLDecoder;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.regex.Pattern;
import tools.jackson.databind.json.JsonMapper;

/** 공개 가능한 값만 허용한다. 파싱에 실패해도 원문으로 대체하지 않는다. */
final class RequestLogSanitizer {
    static final JsonMapper JSON = JsonMapper.builder().build();
    private static final Pattern PRIVATE =
            Pattern.compile(
                    "password|passwd|secret|token|authorization|cookie|apikey|privatekey|credential|cardnumber|cvc|cvv|rrn|ssn|residentnumber|accountnumber|bankaccount|phone|tel|name|address|birth|mobile|session|signature|passphrase|^pwd$|^pin$|^otp$|code$");
    private static final Pattern WRITING =
            Pattern.compile(
                    "content|text|message|html|markdown|description|prompt|question|answer|feedback|comment|memo|body|draft|summary|query|search|keyword");
    private static final Set<String> PUBLIC_FIELDS =
            Set.of(
                    "title",
                    "page",
                    "size",
                    "sort",
                    "order",
                    "limit",
                    "offset",
                    "type",
                    "status",
                    "category",
                    "visibility",
                    "method",
                    "format",
                    "action",
                    "mode",
                    "published",
                    "enabled",
                    "count",
                    "lang",
                    "language",
                    "source",
                    "platform");
    private static final String MASK = "***";

    private RequestLogSanitizer() {}

    static String fingerprint(String text) {
        return "fp:"
                + OneWayIdentifierHasher.hash(text.strip().toLowerCase(Locale.ROOT))
                        .substring(0, 12);
    }

    static String clean(String value, int limit) {
        if (value == null) return null;
        String part = value.substring(0, Math.min(value.length(), limit));
        if (!part.isEmpty() && Character.isHighSurrogate(part.charAt(part.length() - 1)))
            part = part.substring(0, part.length() - 1);
        return part.replaceAll("[\\p{Cntrl}\\u2028\\u2029]", " ");
    }

    static String query(String raw) {
        if (raw == null || raw.isBlank()) return null;
        if (raw.length() > 8192) return MASK;
        try {
            StringJoiner out = new StringJoiner("&");
            for (String pair : raw.split("&")) {
                String[] kv = pair.split("=", 2);
                String key = URLDecoder.decode(kv[0], StandardCharsets.UTF_8);
                if (!validKey(key)) continue;
                String value =
                        kv.length == 2 ? URLDecoder.decode(kv[1], StandardCharsets.UTF_8) : "";
                out.add(
                        URLEncoder.encode(key, StandardCharsets.UTF_8)
                                + "="
                                + URLEncoder.encode(
                                        String.valueOf(field(key, value, 0)),
                                        StandardCharsets.UTF_8));
                if (out.length() >= 512) break;
            }
            return clean(out.toString(), 512);
        } catch (IllegalArgumentException invalid) {
            return MASK;
        }
    }

    static Object body(Object input, boolean keysOnly) {
        if (keysOnly) {
            if (!(input instanceof Map<?, ?> values)) return null;
            input =
                    values.keySet().stream()
                            .map(Object::toString)
                            .filter(RequestLogSanitizer::validKey)
                            .limit(20)
                            .toList();
        }
        Object result = keysOnly ? input : sanitize(input, 0);
        return JSON.writeValueAsBytes(result).length <= 2048 ? result : "[본문 크기 초과]";
    }

    private static boolean validKey(String key) {
        return key.length() <= 64 && key.matches("[\\p{L}_][\\p{L}0-9_.\\[\\]-]*");
    }

    private static Object sanitize(Object input, int depth) {
        if (depth >= 5) return MASK;
        if (input instanceof Map<?, ?> values) {
            Map<String, Object> safe = new LinkedHashMap<>();
            for (var entry : values.entrySet()) {
                if (safe.size() >= 40) break;
                String key = entry.getKey().toString();
                if (validKey(key)) safe.put(key, field(key, entry.getValue(), depth + 1));
            }
            return safe;
        }
        if (input instanceof List<?> items)
            return items.stream().limit(20).map(v -> sanitize(v, depth + 1)).toList();
        return MASK;
    }

    private static Object field(String key, Object value, int depth) {
        String normalized = key.toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9]", "");
        if (Set.of("teamname", "channelname", "containername").contains(normalized)
                && value instanceof String label) return clean(label, 200);
        if (PRIVATE.matcher(normalized).find()) return MASK;
        if (normalized.contains("email")) return value instanceof String s ? fingerprint(s) : MASK;
        if (WRITING.matcher(normalized).find())
            return "["
                    + (value instanceof String s
                            ? s.length()
                            : JSON.writeValueAsString(value).length())
                    + "자]";
        if (value instanceof Map || value instanceof List) return sanitize(value, depth);
        if (!PUBLIC_FIELDS.contains(normalized)) return MASK;
        if (value instanceof String s)
            return clean(s, 200) + (s.length() > 200 ? "…(" + s.length() + "자)" : "");
        return value;
    }
}
