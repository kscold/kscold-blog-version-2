package com.kscold.blog.metricsexport.domain.port.out;

import com.kscold.blog.metricsexport.domain.model.MetricEvent;
import java.time.OffsetDateTime;
import java.util.List;

/** 바깥 서비스(유튜브·로블록스 등)에서 지금 숫자를 읽어 지표 이벤트로 돌려준다. */
public interface ChannelStatsSource {

    String platform();

    boolean isConfigured();

    /** collectedAt은 한국 시간 정시로 내린 값이라 같은 시간대에 다시 돌려도 id가 같다. */
    List<MetricEvent> collect(OffsetDateTime collectedAt);
}
