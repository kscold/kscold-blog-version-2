package com.kscold.blog.shortlink.domain.port.out;

import com.kscold.blog.shortlink.domain.model.ShortLinkAnalytics;
import com.kscold.blog.shortlink.domain.model.ShortLinkClick;
import com.kscold.blog.shortlink.domain.model.ShortLinkStats;
import java.time.Instant;
import java.util.Map;

public interface ShortLinkClickRepository {

    void save(ShortLinkClick click);

    /** 코드별 집계. 기준 시각(now)으로 7일·30일 구간을 나눈다. */
    Map<String, ShortLinkStats> aggregateByCode(Instant now);

    /** 기간 [from, to) 클릭을 날짜·출처·기기 등으로 나눈다. code가 null이면 모든 주소를 합친다. */
    ShortLinkAnalytics analyze(String code, Instant from, Instant to);
}
