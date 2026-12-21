package com.kscold.blog.shortlink.domain.port.out;

import com.kscold.blog.shortlink.domain.model.ShortLink;
import java.util.List;
import java.util.Optional;

public interface ShortLinkRepository {

    Optional<ShortLink> findByCode(String code);

    Optional<ShortLink> findById(String id);

    List<ShortLink> findAll();

    ShortLink save(ShortLink shortLink);
}
