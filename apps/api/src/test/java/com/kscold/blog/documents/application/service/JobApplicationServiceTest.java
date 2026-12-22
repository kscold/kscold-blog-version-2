package com.kscold.blog.documents.application.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import com.kscold.blog.documents.application.dto.SaveJobCommand;
import com.kscold.blog.documents.application.port.in.PrivateDocumentUseCase;
import com.kscold.blog.documents.domain.model.JobApplication.*;
import com.kscold.blog.documents.domain.model.JobPolicy;
import com.kscold.blog.documents.domain.model.PrivateDocument;
import com.kscold.blog.documents.domain.port.out.JobApplicationRepository;
import com.kscold.blog.exception.BusinessException;
import com.kscold.blog.exception.InvalidRequestException;
import com.kscold.blog.exception.ResourceNotFoundException;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

class JobApplicationServiceTest {
    private final JobApplicationRepository jobs = mock(JobApplicationRepository.class);
    private final PrivateDocumentUseCase documents = mock(PrivateDocumentUseCase.class);
    private final JobApplicationService service = new JobApplicationService(jobs, documents);
    private static final String URL = "https://example.com/apply?idx=12";
    private static final Material ATTACHMENT = new Material(Purpose.SENT, "이력서", "file", "", "");
    private static final Progress SUBMITTED =
            new Progress(Stage.SUBMITTED, "2025-12-01T11:30", "채용 사이트", "", "", "", false);
    private static final Progress DRAFT = new Progress(Stage.PREPARING, "", "", "", "", "", false);

    @Test
    void resolvesOriginalFileNameOnlyWithinTheOwnerArchive() {
        when(documents.get("one", "file"))
                .thenReturn(PrivateDocument.builder().id("file").fileName("원본.pdf").build());
        when(jobs.save(any())).thenAnswer(call -> call.getArgument(0));
        var saved = service.create(command(SUBMITTED, List.of(ATTACHMENT)));
        assertThat(saved.getMaterials().getFirst().fileName()).isEqualTo("원본.pdf");
        assertThat(saved.getOwnerId()).isEqualTo("one");
    }

    @Test
    void cannotLinkAnotherOwnersFile() {
        when(documents.get("one", "file")).thenThrow(ResourceNotFoundException.class);
        assertThatThrownBy(() -> service.create(command(SUBMITTED, List.of(ATTACHMENT))))
                .isInstanceOf(ResourceNotFoundException.class);
        verifyNoInteractions(jobs);
    }

    @Test
    void rejectsInconsistentSubmissionAndInvalidDates() {
        assertThatThrownBy(() -> service.create(command(DRAFT, List.of(ATTACHMENT))))
                .isInstanceOf(InvalidRequestException.class);
        assertThatThrownBy(
                        () -> service.create(command(SUBMITTED, List.of(ATTACHMENT, ATTACHMENT))))
                .isInstanceOf(InvalidRequestException.class);
        for (String date : List.of("", "2025-02-29", "2025-12-04T25:00", "2999-04-20")) {
            Progress progress = new Progress(Stage.INTERVIEW, date, "공식", "", "", "", false);
            assertThatThrownBy(() -> service.create(command(progress, List.of())))
                    .isInstanceOf(InvalidRequestException.class);
        }
        verifyNoInteractions(jobs, documents);
    }

    @ParameterizedTest
    @ValueSource(
            strings = {
                "javascript:alert(1)",
                "//example.org",
                "https://alice@example.org",
                "http://",
                "https://bad host"
            })
    void rejectsUnsafeLinks(String url) {
        var item = new Material(Purpose.PREPARATION, "주소", "", "", url);
        assertThatThrownBy(() -> service.create(command(DRAFT, List.of(item))))
                .isInstanceOf(InvalidRequestException.class);
        assertThatThrownBy(() -> JobPolicy.key(posting(url)))
                .isInstanceOf(InvalidRequestException.class);
    }

    @Test
    void deduplicatesMarketingLinksButPreservesJobIds() {
        String key = JobPolicy.key(posting(URL));
        assertThat(JobPolicy.key(posting(URL + "&utm_source=news#apply"))).isEqualTo(key);
        assertThat(JobPolicy.key(posting(URL + "7"))).isNotEqualTo(key);
    }

    @Test
    void validatesSessionAndPageLimits() {
        assertThatThrownBy(() -> service.list("anonymousUser", 0, 1))
                .isInstanceOf(BusinessException.class);
        assertThatThrownBy(() -> service.list("one", 0, 101))
                .isInstanceOf(InvalidRequestException.class);
        assertThatThrownBy(() -> service.get("", "id")).isInstanceOf(BusinessException.class);
        verifyNoInteractions(jobs);
    }

    private Posting posting(String url) {
        return new Posting("예제", "서버", url, "", "", "", Kind.JOB, "", false, null, null);
    }

    private SaveJobCommand command(Progress progress, List<Material> materials) {
        return new SaveJobCommand("one", null, new Entry(posting(URL), progress, materials, ""));
    }
}
