package com.kscold.blog.social.application.service;

import static org.assertj.core.api.Assertions.assertThat;

import com.kscold.blog.social.domain.model.Feed;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

class FeedHashtagsTest {
    @ParameterizedTest
    @ValueSource(
            strings = {
                "# 제목",
                "문장 안의 #AI",
                "https://example.org/#AI",
                "#AI\n이어서 쓰는 글",
                "문장\n    #코드",
                "```sh\n#코드",
                "~~~\n#코드",
                "공개 범위\n#공개 #비공개",
                "#태그 [링크](https://example.org)"
            })
    void ignoresNonTagFooters(String body) {
        assertThat(FeedHashtags.extract(body)).isEmpty();
    }

    @Test
    void keepsOrderAndUnicodeAfterCodeBlock() {
        assertThat(
                        FeedHashtags.extract(
                                "```sh\n#코드\n```\n\n#가독 #AI\n #Jalapeño #AI #오픈_소스 #GPT-6\n"))
                .containsExactly("가독", "AI", "Jalapeño", "오픈_소스", "GPT-6");
    }

    @Test
    void leavesOversizedTagBlocksInTheBody() {
        assertThat(FeedHashtags.extract("#가독 ".repeat(31))).isEmpty();
        assertThat(FeedHashtags.extract("#" + "가".repeat(65))).isEmpty();
    }

    @Test
    void removesOnlyTagsThatWereWrittenInTheBody() {
        Feed feed = Feed.builder().content("기록\n#AI").tags(List.of("개발", "AI")).build();
        assertThat(FeedHashtags.onEdit(feed, "수정")).containsExactly("개발");
    }

    @Test
    void keepsMergedTagWhenOnlyBodyChanges() {
        Feed feed = Feed.builder().content("기록\n#옛이름").tags(List.of("통합")).build();
        assertThat(FeedHashtags.onEdit(feed, "수정\n#옛이름")).containsExactly("통합");
    }
}
