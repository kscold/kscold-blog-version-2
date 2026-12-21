package com.kscold.blog.metricsexport.application.port.in;

public interface ChannelStatsUseCase {

    /** 설정된 모든 채널의 숫자를 읽어 가독으로 보낸다. 보낸 이벤트 수를 돌려준다. */
    int collectAndSend();
}
