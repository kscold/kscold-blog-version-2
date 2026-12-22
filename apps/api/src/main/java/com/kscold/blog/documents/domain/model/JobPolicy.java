package com.kscold.blog.documents.domain.model;

import com.kscold.blog.documents.domain.model.JobApplication.DeadlineType;
import com.kscold.blog.documents.domain.model.JobApplication.Entry;
import com.kscold.blog.documents.domain.model.JobApplication.Material;
import com.kscold.blog.documents.domain.model.JobApplication.Posting;
import com.kscold.blog.documents.domain.model.JobApplication.Purpose;
import com.kscold.blog.exception.InvalidRequestException;
import java.net.URI;
import java.time.DateTimeException;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Locale;
import java.util.stream.Collectors;

public final class JobPolicy {
    private static final ZoneId SEOUL = ZoneId.of("Asia/Seoul");

    private JobPolicy() {}

    public static void validate(Entry entry) {
        var posting = entry.posting();
        var progress = entry.progress();
        if (!posting.url().isEmpty()) url(posting.url());
        checkDeadline(posting);
        var hiring = posting.hiringInfo();
        if (hiring != null) checkEvidence(hiring.checkedOn(), hiring.sourceUrl());
        checkDate(progress.nextAt());
        checkDate(progress.appliedAt());
        boolean submitted = progress.stage().submitted();
        if (submitted) {
            if (progress.appliedAt().isEmpty() || progress.channel().isEmpty()) {
                throw invalid("지원일과 실제 제출 경로를 입력해주세요.");
            }
            if (LocalDate.parse(progress.appliedAt().substring(0, 10))
                    .isAfter(LocalDate.now(SEOUL))) {
                throw invalid("지원일은 오늘 이후로 입력할 수 없습니다.");
            }
        } else if (!progress.appliedAt().isEmpty()
                || !progress.channel().isEmpty()
                || !entry.submittedText().isEmpty()) {
            throw invalid("지원 전에는 제출 기록을 남길 수 없습니다.");
        }
        var documents = new HashSet<String>();
        for (Material item : entry.materials()) {
            if (!submitted && item.purpose() == Purpose.SENT)
                throw invalid("제출 자료의 지원 단계를 확인해주세요.");
            if (!item.documentId().isEmpty()) {
                if (!documents.add(item.documentId()) || !item.url().isEmpty())
                    throw invalid("연결할 문서가 중복되거나 링크가 함께 입력됐습니다.");
            } else if (!item.url().isEmpty()) url(item.url());
        }
    }

    private static void checkDeadline(Posting posting) {
        checkDate(posting.deadline());
        var info = posting.deadlineInfo();
        if (info == null) return;
        if (info.type() == DeadlineType.FIXED && posting.deadline().isEmpty()) {
            throw invalid("마감일을 입력해주세요.");
        }
        if (info.type() != DeadlineType.FIXED
                && info.type() != DeadlineType.CLOSED
                && !posting.deadline().isEmpty()) {
            throw invalid("공고의 마감 구분과 날짜를 확인해주세요.");
        }
        checkEvidence(info.checkedOn(), info.sourceUrl());
    }

    private static void checkEvidence(String checkedOn, String sourceUrl) {
        if (!sourceUrl.isEmpty()) url(sourceUrl);
        if (!checkedOn.isEmpty()) {
            checkDate(checkedOn);
            if (checkedOn.length() != 10
                    || LocalDate.parse(checkedOn).isAfter(LocalDate.now(SEOUL))) {
                throw invalid("공고 확인일은 오늘까지의 날짜만 입력해주세요.");
            }
        }
    }

    private static void checkDate(String value) {
        if (value.isEmpty()) return;
        try {
            if (value.length() == 10) LocalDate.parse(value);
            else if (value.length() == 16) LocalDateTime.parse(value);
            else throw invalid("날짜와 시각을 확인해주세요.");
        } catch (DateTimeException e) {
            throw invalid("날짜와 시각을 확인해주세요.");
        }
    }

    private static URI url(String value) {
        try {
            URI uri = URI.create(value);
            if (("https".equalsIgnoreCase(uri.getScheme())
                            || "http".equalsIgnoreCase(uri.getScheme()))
                    && uri.getHost() != null
                    && uri.getRawUserInfo() == null) return uri;
        } catch (IllegalArgumentException ignored) {
            // 주소나 메모 원문을 오류 메시지에 포함하지 않는다.
        }
        throw invalid("올바른 http 또는 https 주소를 입력해주세요.");
    }

    public static String key(Posting posting) {
        if (posting.url().isEmpty()) {
            return "name:"
                    + (posting.company() + "\n" + posting.position()).toLowerCase(Locale.ROOT);
        }
        // 식별자가 쿼리인 공고도 있어 홍보용 매개변수와 앵커만 제외한다.
        URI uri = url(posting.url()).normalize();
        String query =
                uri.getRawQuery() == null
                        ? ""
                        : Arrays.stream(uri.getRawQuery().split("&"))
                                .filter(pair -> !pair.matches("(?i)(utm_[^=]*|gclid|fbclid)=.*"))
                                .sorted()
                                .collect(Collectors.joining("&"));
        String port = uri.getPort() == -1 ? "" : ":" + uri.getPort();
        return "url:"
                + uri.getHost().toLowerCase(Locale.ROOT)
                + port
                + uri.getRawPath().replaceFirst("/+$", "")
                + "?"
                + query;
    }

    private static InvalidRequestException invalid(String message) {
        return InvalidRequestException.invalidInput(message);
    }
}
