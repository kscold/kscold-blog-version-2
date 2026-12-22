package com.kscold.blog.documents.domain.model;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.Version;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "private_job_applications")
@CompoundIndex(name = "owner_posting", def = "{'ownerId':1, 'postingKey':1}", unique = true)
@CompoundIndex(name = "owner_job_id", def = "{'ownerId':1, '_id':1}")
@CompoundIndex(name = "owner_document", def = "{'ownerId':1, 'materials.documentId':1}")
public class JobApplication {
    @Id private String id;
    @Version private Long version;
    private String ownerId;
    private String postingKey;
    private Posting posting;
    private Progress progress;
    private List<Material> materials;
    private String submittedText;
    private List<Change> history;
    private Instant createdAt;
    private Instant updatedAt;

    public enum Stage {
        SAVED,
        PREPARING,
        SUBMITTED,
        SCREENED,
        TEST,
        INTERVIEW,
        OFFER,
        HIRED,
        SCREEN_REJECTED,
        REJECTED,
        WITHDRAWN,
        CLOSED;

        public boolean submitted() {
            return this != SAVED && this != PREPARING && this != CLOSED;
        }
    }

    public enum Kind {
        JOB,
        INTERNSHIP,
        CONTRACT,
        FREELANCE
    }

    public enum Purpose {
        SENT,
        PREPARATION,
        REFERENCE
    }

    // 공고가 닫혀도 이미 제출한 지원서의 전형 단계는 바뀌지 않는다.
    public enum DeadlineType {
        UNKNOWN,
        FIXED,
        UNTIL_FILLED,
        ROLLING,
        UNSPECIFIED,
        CLOSED
    }

    public record DeadlineInfo(DeadlineType type, String checkedOn, String sourceUrl) {}

    // 공고에 안내된 절차와 실제로 도달한 지원 단계는 별개다.
    public enum HiringType {
        UNKNOWN,
        INTERVIEWS,
        ASSIGNMENT,
        CODING,
        ASSIGNMENT_AND_CODING,
        PRACTICAL,
        OTHER_TEST,
        CONDITIONAL
    }

    public enum EnglishType {
        UNKNOWN,
        UNLISTED,
        PREFERRED,
        DOCUMENTS,
        REQUIRED,
        TEST,
        INTERVIEW,
        CONDITIONAL
    }

    public enum CertificateType {
        UNKNOWN,
        UNLISTED,
        PREFERRED,
        ALTERNATIVE,
        REQUIRED,
        CONDITIONAL
    }

    // 공고에 명시된 자격 요건과 별개로 관리자가 판단한 직무 적합도다.
    public enum RoleFit {
        UNKNOWN,
        MATCH,
        CHECK,
        STRETCH,
        MISMATCH
    }

    // 최소 경력 0은 신입 가능 또는 연차 무관, null은 확인되지 않은 경우다.
    public record HiringInfo(
            HiringType type,
            String summary,
            EnglishType english,
            String englishNote,
            CertificateType certificate,
            RoleFit fit,
            Integer minimumYears,
            String requirements,
            String checkedOn,
            String sourceUrl) {}

    public record Posting(
            String company,
            String position,
            String url,
            String platform,
            String referrer,
            String location,
            Kind kind,
            String deadline,
            boolean starred,
            DeadlineInfo deadlineInfo,
            HiringInfo hiringInfo) {
        // 구버전 화면에서 메모 등을 수정할 때 같은 공고의 확인 기록을 잃지 않는다.
        private Posting retainingEvidence(Posting previous) {
            if (previous == null || !url.equals(previous.url)) return this;
            var dates =
                    deadlineInfo == null && deadline.equals(previous.deadline)
                            ? previous.deadlineInfo
                            : deadlineInfo;
            var process =
                    hiringInfo == null
                                    && company.equals(previous.company)
                                    && position.equals(previous.position)
                            ? previous.hiringInfo
                            : hiringInfo;
            if (dates == deadlineInfo && process == hiringInfo) return this;
            return new Posting(
                    company, position, url, platform, referrer, location, kind, deadline, starred,
                    dates, process);
        }
    }

    // 날짜만 알려진 경우 임의의 시각을 넣지 않는다. 시각이 있을 때는 한국 시간으로 기록한다.
    public record Progress(
            Stage stage,
            String appliedAt,
            String channel,
            String nextStep,
            String nextAt,
            String notes,
            boolean archived) {}

    public record Material(
            Purpose purpose, String label, String documentId, String fileName, String url) {}

    public record Change(Stage stage, boolean archived, Instant recordedAt) {}

    public record Entry(
            Posting posting, Progress progress, List<Material> materials, String submittedText) {}

    public void revise(Entry entry, Instant now) {
        if (createdAt == null) createdAt = now;
        if (progress == null
                || progress.stage() != entry.progress().stage()
                || progress.archived() != entry.progress().archived()) {
            var events = new ArrayList<Change>(history == null ? List.of() : history);
            events.add(new Change(entry.progress().stage(), entry.progress().archived(), now));
            history = List.copyOf(events);
        }
        posting = entry.posting().retainingEvidence(posting);
        postingKey = JobPolicy.key(posting);
        progress = entry.progress();
        materials = List.copyOf(entry.materials());
        submittedText = entry.submittedText();
        updatedAt = now;
    }
}
