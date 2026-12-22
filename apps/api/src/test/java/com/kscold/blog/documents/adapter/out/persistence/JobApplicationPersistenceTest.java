package com.kscold.blog.documents.adapter.out.persistence;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;

import com.kscold.blog.documents.application.dto.SaveJobCommand;
import com.kscold.blog.documents.application.port.in.PrivateDocumentUseCase;
import com.kscold.blog.documents.application.service.JobApplicationService;
import com.kscold.blog.documents.domain.model.JobApplication;
import com.kscold.blog.documents.domain.model.JobApplication.*;
import com.kscold.blog.exception.BusinessException;
import com.kscold.blog.exception.DuplicateResourceException;
import com.kscold.blog.exception.ResourceNotFoundException;
import com.mongodb.client.MongoClients;
import com.mongodb.client.model.IndexOptions;
import java.util.List;
import java.util.UUID;
import org.bson.Document;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.data.mongodb.core.MongoTemplate;

@EnabledIfEnvironmentVariable(
        named = "FEED_LIKE_TEST_MONGO_URI",
        matches = "mongodb://127\\.0\\.0\\.1:27017")
class JobApplicationPersistenceTest {
    private static final HiringInfo PROCESS =
            new HiringInfo(
                    HiringType.PRACTICAL,
                    "코드 리뷰",
                    EnglishType.UNLISTED,
                    "",
                    CertificateType.PREFERRED,
                    RoleFit.CHECK,
                    0,
                    "기사 우대",
                    "2025-01-02",
                    "");

    @Test
    void persistsHistoryAndProtectsOwnerAndVersion() {
        try (var client = MongoClients.create(System.getenv("FEED_LIKE_TEST_MONGO_URI"))) {
            var template =
                    new MongoTemplate(
                            client, "job_test_" + UUID.randomUUID().toString().replace("-", ""));
            template.getCollection(template.getCollectionName(JobApplication.class))
                    .createIndex(
                            new Document("ownerId", 1).append("postingKey", 1),
                            new IndexOptions().unique(true));
            var repository = new JobApplicationRepositoryAdapter(template);
            var service = new JobApplicationService(repository, mock(PrivateDocumentUseCase.class));
            var draft = service.create(new SaveJobCommand("one", null, entry(Stage.SAVED)));
            var id = draft.getId();
            assertThatThrownBy(() -> service.get("two", id))
                    .isInstanceOf(ResourceNotFoundException.class);
            assertThatThrownBy(
                            () ->
                                    service.create(
                                            new SaveJobCommand("one", null, entry(Stage.SAVED))))
                    .isInstanceOf(DuplicateResourceException.class);
            service.create(new SaveJobCommand("two", null, entry(Stage.SAVED)));
            var stale = service.get("one", id);
            var submit = new SaveJobCommand("one", draft.getVersion(), entry(Stage.SUBMITTED));
            var sent = service.update(id, submit);
            assertThatThrownBy(() -> service.update(id, submit))
                    .isInstanceOf(BusinessException.class);
            assertThatThrownBy(() -> repository.save(stale)).isInstanceOf(BusinessException.class);
            service.update(
                    id, new SaveJobCommand("one", sent.getVersion(), entry(Stage.SCREEN_REJECTED)));
            var saved = service.get("one", id);
            assertThat(saved.getHistory())
                    .extracting(Change::stage)
                    .containsExactly(Stage.SAVED, Stage.SUBMITTED, Stage.SCREEN_REJECTED);
            assertThat(saved.getSubmittedText()).isEqualTo("제출 본문");
            assertThat(saved.getProgress().appliedAt()).isEqualTo("2025-01-01");
            var first = service.list("one", 0, 1);
            assertThat(first.getTotalElements()).isEqualTo(1);
            assertThat(first.getContent().getFirst().getPosting().deadlineInfo())
                    .isEqualTo(new DeadlineInfo(DeadlineType.UNTIL_FILLED, "2025-01-01", ""));
            assertThat(first.getContent().getFirst().getPosting().hiringInfo()).isEqualTo(PROCESS);
            assertThat(first.getContent().getFirst().getSubmittedText()).isNull();
            assertThat(first.getContent().getFirst().getHistory()).isNull();
            assertThat(service.list("one", 1, 1)).isEmpty();
        }
    }

    private Entry entry(Stage stage) {
        var posting =
                new Posting(
                        "예제",
                        "서버",
                        "https://example.com/job/100",
                        "게시판",
                        "",
                        "",
                        Kind.JOB,
                        "",
                        true,
                        new DeadlineInfo(DeadlineType.UNTIL_FILLED, "2025-01-01", ""),
                        PROCESS);
        var progress =
                new Progress(
                        stage,
                        stage.submitted() ? "2025-01-01" : "",
                        stage.submitted() ? "공식" : "",
                        "",
                        "",
                        "",
                        false);
        return new Entry(posting, progress, List.of(), stage.submitted() ? "제출 본문" : "");
    }
}
