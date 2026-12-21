package com.kscold.blog.shortlink.application.port.in;

import com.kscold.blog.shortlink.application.dto.SaveShortLinkCommand;
import com.kscold.blog.shortlink.application.dto.ShortLinkSummary;
import com.kscold.blog.shortlink.application.dto.ShortLinkVisitCommand;
import com.kscold.blog.shortlink.domain.model.ShortLink;
import com.kscold.blog.shortlink.domain.model.ShortLinkAnalytics;
import java.util.List;
import java.util.Optional;

public interface ShortLinkUseCase {

    /** 켜진 코드면 목적지를 돌려주고, 사람의 방문이면 클릭을 남긴다. */
    Optional<String> visit(ShortLinkVisitCommand command);

    List<ShortLinkSummary> getSummaries();

    ShortLink save(SaveShortLinkCommand command);

    /** 최근 days일(오늘 포함, 한국 시간) 분석. code가 비어 있으면 모든 주소를 합친다. */
    ShortLinkAnalytics getAnalytics(String code, int days);
}
