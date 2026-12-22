package com.kscold.blog.documents.adapter.in.web;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.kscold.blog.documents.application.dto.SaveJobCommand;
import com.kscold.blog.documents.application.port.in.JobApplicationUseCase;
import com.kscold.blog.documents.domain.model.JobApplication;
import java.time.Instant;
import java.util.List;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockServletContext;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.support.AnnotationConfigWebApplicationContext;

class JobApplicationControllerTest {
    private AnnotationConfigWebApplicationContext context;
    private MockMvc mvc;

    @BeforeEach
    void setUp() {
        context = new AnnotationConfigWebApplicationContext();
        context.setServletContext(new MockServletContext());
        context.register(PrivateDocumentSecurityTest.TestConfiguration.class);
        context.refresh();
        mvc = MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build();
    }

    @AfterEach
    void tearDown() {
        context.close();
    }

    @Test
    void jobDocumentsUseTheAuthenticatedOwnerAndNeverReturnKeys() throws Exception {
        var jobs = context.getBean(JobApplicationUseCase.class);
        when(jobs.create(any()))
                .thenAnswer(
                        invocation -> {
                            SaveJobCommand command = invocation.getArgument(0);
                            assertThat(command.ownerId()).isEqualTo("owner-id");
                            var job = JobApplication.builder().ownerId(command.ownerId()).build();
                            job.revise(command.entry(), Instant.now());
                            return job;
                        });
        mvc.perform(
                        post("/admin/job-applications")
                                .with(authentication(principal("ADMIN")))
                                .contentType("application/json")
                                .content(
                                        """
                        {"posting":{"company":" 예시 ","position":"서버","kind":"JOB",
                          "deadlineInfo":{"type":"ROLLING","checkedOn":"2025-03-01"},
                          "hiringInfo":{"type":"CONDITIONAL","summary":" 필요 시 과제 ","checkedOn":"2025-03-04",
                            "english":"TEST","englishNote":"영어 필기","minimumYears":2,"fit":"CHECK",
                            "certificate":"PREFERRED","requirements":" 자격증 우대 "}},
                         "progress":{"stage":"SAVED"},"materials":[{"purpose":"PREPARATION","label":"초안"}]}
                        """))
                .andExpect(status().isCreated())
                .andExpect(header().string("Cache-Control", "private, no-store"))
                .andExpect(header().string("X-Robots-Tag", "noindex, nofollow, noarchive"))
                .andExpect(jsonPath("$.data.ownerId").doesNotExist())
                .andExpect(jsonPath("$.data.postingKey").doesNotExist())
                .andExpect(jsonPath("$.data.posting.company").value("예시"))
                .andExpect(jsonPath("$.data.posting.deadlineInfo.type").value("ROLLING"))
                .andExpect(jsonPath("$.data.posting.deadlineInfo.checkedOn").value("2025-03-01"))
                .andExpect(jsonPath("$.data.posting.hiringInfo.type").value("CONDITIONAL"))
                .andExpect(jsonPath("$.data.posting.hiringInfo.english").value("TEST"))
                .andExpect(jsonPath("$.data.posting.hiringInfo.englishNote").value("영어 필기"))
                .andExpect(jsonPath("$.data.posting.hiringInfo.minimumYears").value(2))
                .andExpect(jsonPath("$.data.posting.hiringInfo.certificate").value("PREFERRED"))
                .andExpect(jsonPath("$.data.posting.hiringInfo.fit").value("CHECK"))
                .andExpect(jsonPath("$.data.posting.hiringInfo.requirements").value("자격증 우대"))
                .andExpect(jsonPath("$.data.posting.hiringInfo.summary").value("필요 시 과제"))
                .andExpect(jsonPath("$.data.posting.hiringInfo.checkedOn").value("2025-03-04"))
                .andExpect(jsonPath("$.data.history[0].stage").value("SAVED"));
    }

    @Test
    void rejectsNegativeExperienceBeforeSaving() throws Exception {
        mvc.perform(
                        post("/admin/job-applications")
                                .with(authentication(principal("ADMIN")))
                                .contentType("application/json")
                                .content(
                                        """
                                {"posting":{"company":"예시","position":"서버","kind":"JOB",
                                "hiringInfo":{"type":"UNKNOWN","english":"UNKNOWN","minimumYears":-1}},
                                "progress":{"stage":"SAVED"},"materials":[]}
                                """))
                .andExpect(status().isBadRequest());
        verifyNoInteractions(context.getBean(JobApplicationUseCase.class));
    }

    @Test
    void rejectsInvalidJobMaterialsBeforeSaving() throws Exception {
        mvc.perform(
                        post("/admin/job-applications")
                                .with(authentication(principal("ADMIN")))
                                .contentType("application/json")
                                .content(
                                        """
                        {"posting":{"company":"예시","position":"서버","kind":"JOB"},
                         "progress":{"stage":"SAVED"},"materials":[{"purpose":"PREPARATION","label":" "}]}
                        """))
                .andExpect(status().isBadRequest());
        verifyNoInteractions(context.getBean(JobApplicationUseCase.class));
    }

    private UsernamePasswordAuthenticationToken principal(String role) {
        return new UsernamePasswordAuthenticationToken(
                "owner-id", null, List.of(new SimpleGrantedAuthority("ROLE_" + role)));
    }
}
