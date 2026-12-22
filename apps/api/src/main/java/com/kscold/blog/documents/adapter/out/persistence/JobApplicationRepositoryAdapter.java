package com.kscold.blog.documents.adapter.out.persistence;

import com.kscold.blog.documents.domain.model.JobApplication;
import com.kscold.blog.documents.domain.port.out.JobApplicationRepository;
import com.kscold.blog.exception.BusinessException;
import com.kscold.blog.exception.DuplicateResourceException;
import com.kscold.blog.exception.ErrorCode;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class JobApplicationRepositoryAdapter implements JobApplicationRepository {
    private final MongoTemplate mongo;

    @Override
    public Page<JobApplication> list(String ownerId, Pageable pageable) {
        Query query = Query.query(owned(ownerId));
        long count = mongo.count(query, JobApplication.class);
        query.fields().exclude("submittedText", "history");
        return new PageImpl<>(
                mongo.find(query.with(pageable), JobApplication.class), pageable, count);
    }

    @Override
    public Optional<JobApplication> find(String ownerId, String id) {
        Query query = Query.query(owned(ownerId).and("_id").is(id));
        return Optional.ofNullable(mongo.findOne(query, JobApplication.class));
    }

    @Override
    public JobApplication save(JobApplication job) {
        try {
            return mongo.save(job);
        } catch (DuplicateKeyException e) {
            throw new DuplicateResourceException(
                    ErrorCode.DUPLICATE_RESOURCE, "이미 등록한 공고입니다. 보관함도 확인해주세요.");
        } catch (OptimisticLockingFailureException e) {
            throw new BusinessException(ErrorCode.JOB_CHANGED);
        }
    }

    @Override
    public boolean usesDocument(String ownerId, String documentId) {
        return mongo.exists(
                Query.query(owned(ownerId).and("materials.documentId").is(documentId)),
                JobApplication.class);
    }

    private Criteria owned(String ownerId) {
        return Criteria.where("ownerId").is(ownerId);
    }
}
