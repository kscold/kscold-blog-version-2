package com.kscold.blog.vault.agent.application.service;

import com.kscold.blog.vault.agent.application.dto.response.AgentUsageResponse;
import com.kscold.blog.vault.agent.application.dto.response.AgentUsageResponse.Day;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Date;
import java.util.HashMap;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.bson.Document;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AgentUsageService {
    private static final ZoneId SEOUL = ZoneId.of("Asia/Seoul");
    private final MongoTemplate mongo;

    public AgentUsageResponse usage(int days) {
        LocalDate today = LocalDate.now(SEOUL);
        LocalDate start = today.minusDays(days - 1L);
        LocalDate end = today.plusDays(1);
        Document range =
                new Document("$gte", Date.from(start.atStartOfDay(SEOUL).toInstant()))
                        .append("$lt", Date.from(end.atStartOfDay(SEOUL).toInstant()));
        var stats =
                mongo.getCollection("vault_agent_chat_messages")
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
        var daily = new HashMap<String, Day>();
        for (var row : stats.getList("daily", Document.class)) {
            String date = row.getString("_id");
            daily.put(
                    date,
                    new Day(
                            date,
                            count(row, "questions"),
                            count(row, "members"),
                            count(row, "answers"),
                            count(row, "cited")));
        }
        var sessions = stats.getList("sessions", Document.class);
        long total = sessions.isEmpty() ? 0 : count(sessions.getFirst(), "total");
        var tokens =
                mongo.getCollection("vault_agent_token_usage")
                        .find(
                                new Document(
                                        "_id",
                                        new Document("$gte", start.toString())
                                                .append("$lt", end.toString())));
        long input = 0, output = 0, answers = 0, suggestions = 0;
        for (var row : tokens) {
            input += count(row, "input");
            output += count(row, "output");
            answers += count(row, "answers");
            suggestions += count(row, "suggestions");
        }
        return new AgentUsageResponse(
                total,
                input,
                output,
                answers,
                suggestions,
                start.datesUntil(end)
                        .map(LocalDate::toString)
                        .map(date -> daily.getOrDefault(date, new Day(date, 0, 0, 0, 0)))
                        .toList());
    }

    private static long count(Document row, String name) {
        return row.get(name) instanceof Number value ? value.longValue() : 0;
    }
}
