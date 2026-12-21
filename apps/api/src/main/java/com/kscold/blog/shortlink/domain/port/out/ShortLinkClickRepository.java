package com.kscold.blog.shortlink.domain.port.out;

import com.kscold.blog.shortlink.domain.model.ShortLinkClick;
import com.kscold.blog.shortlink.domain.model.ShortLinkStats;
import java.time.Instant;
import java.util.Map;

public interface ShortLinkClickRepository {

    void save(ShortLinkClick click);

    /** 코드별 집계. 기준 시각(now)으로 7일·30일 구간을 나눈다. */
    Map<String, ShortLinkStats> aggregateByCode(Instant now);
}
