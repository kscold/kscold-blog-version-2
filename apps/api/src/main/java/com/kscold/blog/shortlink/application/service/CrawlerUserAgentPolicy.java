package com.kscold.blog.shortlink.application.service;

import java.util.Locale;
import java.util.regex.Pattern;

/** 집계에서 뺄 자동 요청(검색 크롤러·링크 미리보기·스크립트)을 User-Agent로 가린다. 인앱 브라우저는 사람으로 본다. */
final class CrawlerUserAgentPolicy {

    private static final Pattern AUTOMATED =
            Pattern.compile(
                    "bot|crawl|spider|slurp|preview|scrap|fetch|monitor|headless|lighthouse"
                            + "|facebookexternalhit|facebookcatalog|meta-externalagent|embedly"
                            + "|whatsapp|telegram|discord|slack|skype|kakaotalk-scrap|yeti|daum"
                            + "|curl|wget|python|java/|go-http|okhttp|axios|node-fetch|httpclient"
                            + "|postman|insomnia|bingpreview|google-inspectiontool");

    private CrawlerUserAgentPolicy() {}

    static boolean isAutomated(String userAgent) {
        if (userAgent == null || userAgent.isBlank()) {
            return true;
        }
        return AUTOMATED.matcher(userAgent.toLowerCase(Locale.ROOT)).find();
    }
}
