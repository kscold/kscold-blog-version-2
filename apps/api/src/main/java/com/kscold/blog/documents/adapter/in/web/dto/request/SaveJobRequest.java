package com.kscold.blog.documents.adapter.in.web.dto.request;

import com.kscold.blog.documents.application.dto.SaveJobCommand;
import com.kscold.blog.documents.domain.model.JobApplication;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@AllArgsConstructor
public class SaveJobRequest {
    @PositiveOrZero private Long version;
    @NotNull @Valid private PostingRequest posting;
    @NotNull @Valid private ProgressRequest progress;

    @NotNull
    @Size(max = 24)
    private List<@NotNull @Valid MaterialRequest> materials;

    @Size(max = 30000)
    private String submittedText;

    public SaveJobCommand toCommand(String ownerId) {
        var entry =
                new JobApplication.Entry(
                        posting.toPosting(),
                        progress.toProgress(),
                        materials.stream().map(MaterialRequest::toMaterial).toList(),
                        submittedText == null ? "" : submittedText);
        return new SaveJobCommand(ownerId, version, entry);
    }

    private static String text(String value) {
        return value == null ? "" : value.strip();
    }

    public record PostingRequest(
            @NotBlank @Size(max = 120) String company,
            @NotBlank @Size(max = 180) String position,
            @Size(max = 2048) String url,
            @Size(max = 60) String platform,
            @Size(max = 60) String referrer,
            @Size(max = 120) String location,
            @NotNull JobApplication.Kind kind,
            @Size(max = 16) String deadline,
            boolean starred,
            @Valid DeadlineRequest deadlineInfo,
            @Valid HiringRequest hiringInfo) {
        JobApplication.Posting toPosting() {
            return new JobApplication.Posting(
                    text(company),
                    text(position),
                    text(url),
                    text(platform),
                    text(referrer),
                    text(location),
                    kind,
                    text(deadline),
                    starred,
                    deadlineInfo == null ? null : deadlineInfo.toInfo(),
                    hiringInfo == null ? null : hiringInfo.toInfo());
        }
    }

    public record HiringRequest(
            @NotNull JobApplication.HiringType type,
            @Size(max = 400) String summary,
            @NotNull JobApplication.EnglishType english,
            @Size(max = 240) String englishNote,
            JobApplication.CertificateType certificate,
            JobApplication.RoleFit fit,
            @PositiveOrZero @Max(60) Integer minimumYears,
            @Size(max = 400) String requirements,
            @Size(max = 10) String checkedOn,
            @Size(max = 2048) String sourceUrl) {
        JobApplication.HiringInfo toInfo() {
            return new JobApplication.HiringInfo(
                    type,
                    text(summary),
                    english,
                    text(englishNote),
                    certificate == null ? JobApplication.CertificateType.UNKNOWN : certificate,
                    fit == null ? JobApplication.RoleFit.UNKNOWN : fit,
                    minimumYears,
                    text(requirements),
                    text(checkedOn),
                    text(sourceUrl));
        }
    }

    public record DeadlineRequest(
            @NotNull JobApplication.DeadlineType type,
            @Size(max = 10) String checkedOn,
            @Size(max = 2048) String sourceUrl) {
        JobApplication.DeadlineInfo toInfo() {
            return new JobApplication.DeadlineInfo(type, text(checkedOn), text(sourceUrl));
        }
    }

    public record ProgressRequest(
            @NotNull JobApplication.Stage stage,
            @Size(max = 16) String appliedAt,
            @Size(max = 80) String channel,
            @Size(max = 320) String nextStep,
            @Size(max = 16) String nextAt,
            @Size(max = 5000) String notes,
            boolean archived) {
        JobApplication.Progress toProgress() {
            return new JobApplication.Progress(
                    stage,
                    text(appliedAt),
                    text(channel),
                    text(nextStep),
                    text(nextAt),
                    text(notes),
                    archived);
        }
    }

    public record MaterialRequest(
            @NotNull JobApplication.Purpose purpose,
            @NotBlank @Size(max = 160) String label,
            @Size(max = 36) String documentId,
            @Size(max = 2048) String url) {
        JobApplication.Material toMaterial() {
            return new JobApplication.Material(
                    purpose, text(label), text(documentId), "", text(url));
        }
    }
}
