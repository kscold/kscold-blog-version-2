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

class JobDeadlineTest {
    private static final String URL = "https://example.org/jobs/1";
    private static final DeadlineInfo CHECKED =
            new DeadlineInfo(DeadlineType.FIXED, "2025-04-01", "https://example.org/notice");
    private static final String DATE = "2025-04-02T20:00";

    @ParameterizedTest
    @CsvSource({
        "FIXED,'',2025-04-01",
        "ROLLING,2025-04-01,2025-03-31",
        "UNTIL_FILLED,2025-04-01T20:00,2025-03-31",
        "UNSPECIFIED,'',2025-02-29",
        "UNKNOWN,'',2999-12-31",
        "CLOSED,'',2025-04-02T21:00",
        "FIXED,2025-04-02T24:00,2025-03-31"
    })
    void rejectsInconsistentDates(DeadlineType type, String deadline, String checkedOn) {
        var record = entry(URL, deadline, new DeadlineInfo(type, checkedOn, ""));
        assertThatThrownBy(() -> JobPolicy.validate(record))
                .isInstanceOf(InvalidRequestException.class);
    }

    @Test
    void validatesEvidenceEvenWhenPostingHasNoLink() {
        var info = new DeadlineInfo(DeadlineType.ROLLING, "", "javascript:alert(1)");
        assertThatThrownBy(() -> JobPolicy.validate(entry("", "", info)))
                .isInstanceOf(InvalidRequestException.class);
    }

    @Test
    void acceptsVerifiedClosureWithoutInventingAClosingDateOrRejectingCandidate() {
        var job = new JobApplication();
        job.revise(entry(URL, DATE, CHECKED), Instant.EPOCH);
        var closed = entry(URL, "", new DeadlineInfo(DeadlineType.CLOSED, "2025-04-01", ""));
        JobPolicy.validate(closed);
        job.revise(closed, Instant.now());
        assertThat(job.getHistory()).extracting(Change::stage).containsExactly(Stage.SUBMITTED);
    }

    @Test
    void olderEditorPreservesEvidenceOnSamePosting() {
        var job = new JobApplication();
        job.revise(entry(URL, DATE, CHECKED), Instant.EPOCH);
        job.revise(entry(URL, DATE, null), Instant.now());
        assertThat(job.getPosting().deadlineInfo()).isEqualTo(CHECKED);
    }

    @ParameterizedTest
    @CsvSource({
        "https://example.org/jobs/2,2025-04-02T20:00",
        "https://example.org/jobs/1,2025-04-05"
    })
    void olderEditorCannotTransferEvidenceToChangedPosting(String url, String date) {
        var job = new JobApplication();
        job.revise(entry(URL, DATE, CHECKED), Instant.EPOCH);
        job.revise(entry(url, date, null), Instant.now());
        assertThat(job.getPosting().deadlineInfo()).isNull();
    }

    private Entry entry(String url, String date, DeadlineInfo info) {
        var posting = new Posting("예시", "웹", url, "", "", "", Kind.JOB, date, false, info, null);
        var progress = new Progress(Stage.SUBMITTED, "2025-03-01", "공식", "", "", "", false);
        return new Entry(posting, progress, List.of(), "지원");
    }
}
