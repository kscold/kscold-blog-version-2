package com.kscold.blog.vault.agent.adapter.out.persistence;

import com.kscold.blog.vault.agent.domain.port.out.AgentUsageRepository;
import java.time.LocalDate;
import java.util.Date;
import java.util.HashMap;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.bson.Document;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.stereotype.Repository;

@Repository
@RequiredArgsConstructor
public class MongoAgentUsageRepositoryAdapter implements AgentUsageRepository {
    private final MongoTemplate mongo;

    @Override
    public Usage findBetween(LocalDate start, LocalDate endExclusive) {
        var stats = messageStats(start, endExclusive);
        var messages = new HashMap<String, Messages>();
        for (var row : stats.getList("daily", Document.class)) {
            messages.put(
                    row.getString("_id"),
                    new Messages(
                            count(row, "questions"),
                            count(row, "members"),
                            count(row, "answers"),
                            count(row, "cited")));
        }
        var sessions = stats.getList("sessions", Document.class);
        long total = sessions.isEmpty() ? 0 : count(sessions.getFirst(), "total");
        var tokens = new HashMap<String, Tokens>();
        var range = new Document("$gte", start.toString()).append("$lt", endExclusive.toString());
        for (var row :
                mongo.getCollection("vault_agent_token_usage").find(new Document("_id", range))) {
            tokens.put(
                    row.getString("_id"),
                    new Tokens(
                            count(row, "input"),
                            count(row, "output"),
                            count(row, "answers"),
                            count(row, "suggestions")));
        }
        return new Usage(total, messages, tokens);
    }

    private Document messageStats(LocalDate start, LocalDate end) {
        Document range =
                new Document("$gte", Date.from(start.atStartOfDay(SEOUL).toInstant()))
                        .append("$lt", Date.from(end.atStartOfDay(SEOUL).toInstant()));
        return mongo.getCollection("vault_agent_chat_messages")
                .aggregate(
                        List.of(
                                new Document("$match", new Document("createdAt", range)),
                                Document.parse(
                                        """
                  {"$facet":{
                    "daily":[{"$group":{
                      "_id":{"$dateToString":{"date":"$createdAt","format":"%Y-%m-%d","timezone":"Asia/Seoul"}},
                      "questions":{"$sum":{"$cond":[{"$eq":["$role","user"]},1,0]}},
                      "members":{"$sum":{"$cond":[{"$and":[{"$eq":["$role","user"]},{"$gt":["$userId",""]}]},1,0]}},
                      "answers":{"$sum":{"$cond":[{"$eq":["$role","assistant"]},1,0]}},
                      "cited":{"$sum":{"$cond":[{"$and":[{"$eq":["$role","assistant"]},{"$ne":[{"$ifNull":["$sources",[]]},[]]}]},1,0]}}
                    }}],
                    "sessions":[{"$match":{"role":"user","scopeKey":{"$type":"string","$ne":""}}},{"$group":{"_id":"$scopeKey"}},{"$count":"total"}]
                  }}
                  """)))
                .first();
    }

    private static long count(Document row, String name) {
        return row.get(name) instanceof Number value ? value.longValue() : 0;
    }
}
