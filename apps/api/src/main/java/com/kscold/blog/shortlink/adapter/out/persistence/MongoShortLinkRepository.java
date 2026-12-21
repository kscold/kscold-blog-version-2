package com.kscold.blog.shortlink.adapter.out.persistence;

import com.kscold.blog.shortlink.domain.model.ShortLink;
import java.util.Optional;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface MongoShortLinkRepository extends MongoRepository<ShortLink, String> {

    Optional<ShortLink> findByCode(String code);
}
