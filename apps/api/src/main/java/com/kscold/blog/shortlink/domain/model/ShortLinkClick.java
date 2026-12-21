package com.kscold.blog.shortlink.domain.model;

import java.time.Instant;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

/**
 * 짧은 주소 클릭 한 번. IP·브라우저 원문은 남기지 않고, 그날만 쓰는 비밀값으로 섞은 해시만 둔다. 하루 단위 순방문 수를 셀 수는 있지만 다른 날이나 다른 기록과 이어
 * 붙일 수는 없다. 400일 뒤 자동으로 지운다.
 */
@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "short_link_clicks")
@CompoundIndex(name = "code_clicked", def = "{'code': 1, 'clickedAt': -1}")
public class ShortLinkClick {

    @Id private String id;
    private String code;
    private String source;
    private String visitorDayHash;
    private String referrerHost;
    private String deviceType;
    private String os;
    private String browser;
    private String language;

    @Indexed(name = "clicked_ttl", expireAfter = "400d")
    private Instant clickedAt;
}
