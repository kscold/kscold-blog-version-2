package com.kscold.blog.shortlink.adapter.out.persistence;

import com.kscold.blog.shortlink.domain.model.ShortLink;
import com.kscold.blog.shortlink.domain.port.out.ShortLinkRepository;
import java.util.List;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;

@Repository
@RequiredArgsConstructor
public class ShortLinkRepositoryAdapter implements ShortLinkRepository {

    private final MongoShortLinkRepository repository;

    @Override
    public Optional<ShortLink> findByCode(String code) {
        return repository.findByCode(code);
    }

    @Override
    public Optional<ShortLink> findById(String id) {
        return repository.findById(id);
    }

    @Override
    public List<ShortLink> findAll() {
        return repository.findAll();
    }

    @Override
    public ShortLink save(ShortLink shortLink) {
        return repository.save(shortLink);
    }
}
