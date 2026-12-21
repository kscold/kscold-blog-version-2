package com.kscold.blog.shortlink.application.service;

import com.kscold.blog.shared.security.OneWayIdentifierHasher;
import java.security.SecureRandom;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.HexFormat;
import org.springframework.stereotype.Component;

/**
 * 하루 순방문을 세기 위한 해시. 프로세스가 뜰 때 만든 비밀값을 섞어서, 저장된 해시만으로는 IP를 되짚을 수 없게 한다. 비밀값은 어디에도 저장하지 않아 서버가 다시 뜨면
 * 그날 순방문이 조금 더 세질 수 있다(개인정보를 덜 남기는 쪽을 고름).
 */
@Component
class VisitorDayHasher {

    private static final ZoneId KOREA = ZoneId.of("Asia/Seoul");

    private final String secret;

    VisitorDayHasher() {
        byte[] bytes = new byte[32];
        new SecureRandom().nextBytes(bytes);
        this.secret = HexFormat.of().formatHex(bytes);
    }

    String hash(String clientAddress, String userAgent) {
        String day = LocalDate.now(KOREA).toString();
        return OneWayIdentifierHasher.hash(
                secret + "|" + day + "|" + clientAddress + "|" + userAgent);
    }
}
