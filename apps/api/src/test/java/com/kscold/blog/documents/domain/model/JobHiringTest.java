package com.kscold.blog.documents.domain.model;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.kscold.blog.documents.domain.model.JobApplication.*;
import com.kscold.blog.exception.InvalidRequestException;
import java.time.Instant;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class JobHiringTest {
    private static final String LINK = "https://example.org/jobs/1";
    private static final HiringInfo CHECKED =
            new HiringInfo(
                    HiringType.ASSIGNMENT_AND_CODING,
                    "과제 후 현장 코딩",
                    EnglishType.PREFERRED,
                    "문서 작성 우대",
                    CertificateType.ALTERNATIVE,
                    RoleFit.MATCH,
                    2,
                    "관련 경력으로 대체 가능",
                    "2025-04-01",
                    LINK);

    @ParameterizedTest
    @CsvSource({
        "2999-10-01,''",
        "2026-02-29,''",
        "2025-03-01,javascript:bad",
        "2025-01-01,https://me@example.org/"
    })
    void rejectsUnsafeSourcesAndInvalidDates(String day, String link) {
        var info =
                new HiringInfo(
                        HiringType.UNKNOWN,
                        "",
                        EnglishType.UNKNOWN,
                        "",
                        CertificateType.UNKNOWN,
                        RoleFit.UNKNOWN,
                        null,
                        "",
                        day,
                        link);
        assertThatThrownBy(() -> JobPolicy.validate(entry("서버", "", info)))
                .isInstanceOf(InvalidRequestException.class);
    }

    @Test
    void legacyEditsKeepHiringDataEvenWhenDeadlineChanges() {
        var job = saved();
        job.revise(entry("서버", "2025-04-03", null), Instant.now());
        assertThat(job.getPosting().hiringInfo()).isEqualTo(CHECKED);
    }

    @Test
    void neverInheritsSelectionProcessOfAnotherRole() {
        var job = saved();
        job.revise(entry("웹", "", null), Instant.now());
        assertThat(job.getPosting().hiringInfo()).isNull();
    }

    @Test
    void explicitUnknownClearsEvidenceAndKeepsStage() {
        var job = saved();
        var unknown =
                new HiringInfo(
                        HiringType.UNKNOWN,
                        "",
                        EnglishType.UNKNOWN,
                        "",
                        CertificateType.UNKNOWN,
                        RoleFit.UNKNOWN,
                        null,
                        "",
                        "",
                        "");
        job.revise(entry("서버", "", unknown), Instant.now());
        assertThat(job.getPosting().hiringInfo()).isEqualTo(unknown);
        assertThat(job.getHistory()).extracting(Change::stage).containsExactly(Stage.SAVED);
    }

    private JobApplication saved() {
        var job = new JobApplication();
        job.revise(entry("서버", "", CHECKED), Instant.EPOCH);
        return job;
    }

    private Entry entry(String role, String date, HiringInfo info) {
        var posting = new Posting("예시", role, LINK, "", "", "", Kind.JOB, date, false, null, info);
        return new Entry(
                posting, new Progress(Stage.SAVED, "", "", "", "", "", false), List.of(), "");
    }
}
