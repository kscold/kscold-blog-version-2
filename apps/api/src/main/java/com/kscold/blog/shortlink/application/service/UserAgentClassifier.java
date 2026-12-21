package com.kscold.blog.shortlink.application.service;

import java.util.Locale;

/** User-Agent를 기기·운영체제·브라우저 세 칸으로만 거칠게 나눈다. 원문은 남기지 않는다. */
final class UserAgentClassifier {

    record Classification(String deviceType, String os, String browser) {}

    private UserAgentClassifier() {}

    static Classification classify(String userAgent) {
        String value = userAgent == null ? "" : userAgent.toLowerCase(Locale.ROOT);
        return new Classification(deviceType(value), os(value), browser(value));
    }

    private static String deviceType(String value) {
        if (value.contains("ipad") || value.contains("tablet")) return "tablet";
        if (value.contains("android") && !value.contains("mobile")) return "tablet";
        if (value.contains("mobi") || value.contains("iphone") || value.contains("android")) {
            return "mobile";
        }
        return "desktop";
    }

    private static String os(String value) {
        if (value.contains("iphone") || value.contains("ipad") || value.contains("ios"))
            return "iOS";
        if (value.contains("android")) return "Android";
        if (value.contains("windows")) return "Windows";
        if (value.contains("mac os") || value.contains("macintosh")) return "macOS";
        if (value.contains("cros")) return "ChromeOS";
        if (value.contains("linux")) return "Linux";
        return "기타";
    }

    /** 앱 안 브라우저를 먼저 본다. 인스타·틱톡에서 연 방문이 일반 사파리로 섞이지 않게 한다. */
    private static String browser(String value) {
        if (value.contains("instagram")) return "Instagram 앱";
        if (value.contains("musical_ly")
                || value.contains("bytedance")
                || value.contains("tiktok")) {
            return "TikTok 앱";
        }
        if (value.contains("fban") || value.contains("fbav")) return "Facebook 앱";
        if (value.contains("kakaotalk")) return "카카오톡 앱";
        if (value.contains("naver")) return "네이버 앱";
        if (value.contains("youtube")) return "YouTube 앱";
        if (value.contains("twitter")) return "X 앱";
        if (value.contains("samsungbrowser")) return "Samsung Internet";
        if (value.contains("edg/") || value.contains("edga/") || value.contains("edgios"))
            return "Edge";
        if (value.contains("whale")) return "Whale";
        if (value.contains("firefox") || value.contains("fxios")) return "Firefox";
        if (value.contains("crios") || value.contains("chrome")) return "Chrome";
        if (value.contains("safari")) return "Safari";
        return "기타";
    }
}
