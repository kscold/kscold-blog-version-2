from __future__ import annotations

import re
from dataclasses import replace

from bson import ObjectId
from qdrant_client import models

from agent.tools.models import ContentAccessScope, SearchHit, SearchOptions
from agent.tools.profile import profile_query_matches, public_profile_note
from agent.tools.intent import query_intent


class VaultSearchMixin:
    """Qdrant 의미 검색, MongoDB 키워드 검색, 링크 확장을 같은 권한 범위로 실행합니다."""

    def search(self, query: str, options: SearchOptions) -> list[SearchHit]:
        intent = query_intent(query)
        if options.content_types and intent.content_types:
            selected_types = options.content_types & intent.content_types
            if not selected_types:
                return []
        else:
            selected_types = options.content_types or intent.content_types
        options = replace(options, content_types=selected_types)
        if intent.article_title:
            if options.active_folder_name or options.limit < 1:
                return []
            # 관리자가 공개 화면에서 질문해도 같은 제목의 초안이나 보관 글을 섞지 않는다.
            matches = list(self.posts.find({"$and": [
                self._post_access_filter(options.scope),
                {"status": "PUBLISHED", "title": intent.article_title},
            ]}).limit(2))
            if len(matches) != 1:
                return []
            return [SearchHit(note=self._to_post(matches[0]), score=1.0)]
        folder_ids = self.resolve_folder_scope(options.active_folder_name)
        if intent.recent or (intent.content_types and not intent.topic):
            if selected_types == frozenset({"profile"}) and not intent.recent:
                return [SearchHit(note=public_profile_note(), score=1.0)]
            return self.recent_records(intent.topic, options, folder_ids)
        search_query = intent.topic if intent.content_types else query
        keyword_hits = self.keyword_search(
            search_query,
            options.limit * 2,
            folder_ids,
            options.scope,
            options.content_types,
        )
        try:
            if (
                self.qdrant.count(
                    collection_name=self.config.qdrant_collection,
                    exact=True,
                ).count
                == 0
            ):
                return keyword_hits[: options.limit]
            vector_hits = self._vector_search(
                search_query,
                options.limit,
                folder_ids,
                options.scope,
                options.content_types,
            )
        except Exception:
            return keyword_hits[: options.limit]
        return self._merge_search_hits(
            vector_hits,
            keyword_hits,
            options.limit,
            self._language_hints(self._query_terms(query)),
        )

    def search_vault(self, query: str, options: SearchOptions) -> list[SearchHit]:
        vault_options = SearchOptions(
            limit=options.limit,
            active_folder_name=options.active_folder_name,
            scope=options.scope,
            content_types=frozenset({"vault"}),
        )
        return self.search(query, vault_options)

    def _vector_search(
        self,
        query: str,
        limit: int,
        folder_ids: set[str | ObjectId],
        scope: ContentAccessScope,
        content_types: frozenset[str],
    ) -> list[SearchHit]:
        type_filter = None
        if content_types:
            conditions = [models.FieldCondition(
                key="content_type", match=models.MatchAny(any=sorted(content_types))
            )]
            if "vault" in content_types:
                conditions.append(models.IsEmptyCondition(is_empty=models.PayloadField(key="content_type")))
            type_filter = models.Filter(should=conditions)
        response = self.qdrant.query_points(
            collection_name=self.config.qdrant_collection,
            query=self.embed_text(query),
            query_filter=type_filter,
            # 후보는 넉넉히 받고 원본 MongoDB 권한을 반드시 다시 적용합니다.
            limit=max(limit * 5, 25),
            with_payload=True,
        )
        scored_refs = [
            (
                hit,
                str(hit.payload.get("content_type") or "vault"),
                str(hit.payload.get("document_id") or hit.payload.get("note_id")),
            )
            for hit in response.points
            if hit.payload and (hit.payload.get("document_id") or hit.payload.get("note_id"))
            and (
                not content_types
                or str(hit.payload.get("content_type") or "vault") in content_types
            )
        ]
        documents = self._fetch_index_documents(
            [(content_type, document_id) for _, content_type, document_id in scored_refs], scope
        )
        if folder_ids:
            documents = {
                key: note
                for key, note in documents.items()
                if note.content_type != "vault"
                or note.folder_id in folder_ids
                or str(note.folder_id) in folder_ids
            }
        return [
            SearchHit(note=documents[f"{content_type}:{document_id}"], score=float(hit.score) + 1)
            for hit, content_type, document_id in scored_refs
            if f"{content_type}:{document_id}" in documents
        ]

    def keyword_search(
        self,
        query: str,
        limit: int,
        folder_ids: set[str | ObjectId] | None = None,
        scope: ContentAccessScope | None = None,
        content_types: frozenset[str] = frozenset(),
    ) -> list[SearchHit]:
        access_scope = scope or ContentAccessScope()
        terms = self._query_terms(query)
        language_hints = self._language_hints(terms)
        folder_filter = {"folderId": {"$in": list(folder_ids)}} if folder_ids else {}
        vault_filter = self._vault_access_filter(access_scope)
        if not terms:
            if content_types and "vault" not in content_types:
                return []
            query_filter = {"$and": [vault_filter, folder_filter]} if folder_filter else vault_filter
            return [
                SearchHit(note=self._to_note(document), score=0.35)
                for document in self.notes.find(query_filter).limit(limit)
            ]
        conditions = [
            condition
            for term in terms
            for condition in (
                {"title": {"$regex": re.escape(term), "$options": "i"}},
                {"content": {"$regex": re.escape(term), "$options": "i"}},
                {"tags": {"$regex": re.escape(term), "$options": "i"}},
            )
        ]
        query_filter = (
            {"$and": [vault_filter, folder_filter, {"$or": conditions}]}
            if folder_filter
            else {"$and": [vault_filter, {"$or": conditions}]}
        )
        candidates = (
            [self._to_note(document) for document in self.notes.find(query_filter).limit(800)]
            if not content_types or "vault" in content_types
            else []
        )
        if (not folder_ids or "blog" in content_types) and (not content_types or "blog" in content_types):
            candidates.extend(self._post_candidates(conditions, access_scope))
        if (not folder_ids or "feed" in content_types) and (not content_types or "feed" in content_types):
            candidates.extend(self._feed_candidates(conditions, access_scope))
        if (not folder_ids or "profile" in content_types) and (not content_types or "profile" in content_types):
            profile = public_profile_note()
            if profile_query_matches(query, terms) or self._note_matches_query_focus(profile, terms):
                candidates.append(profile)
        scored = [
            SearchHit(
                note=candidate,
                score=self._keyword_score(candidate, terms, language_hints, bool(folder_ids)),
            )
            for candidate in candidates
        ]
        if (
            not folder_ids
            and (not content_types or "profile" in content_types)
            and profile_query_matches(query, terms)
        ):
            scored.append(SearchHit(note=public_profile_note(), score=12.0))
        scored.sort(key=lambda hit: hit.score, reverse=True)
        return self._balanced_hits(scored, language_hints, terms, limit)

    def resolve_folder_scope(self, active_folder_name: str) -> set[str | ObjectId]:
        if not active_folder_name:
            return set()
        folder = self.folders.find_one(
            {
                "$or": [
                    {"name": active_folder_name},
                    {"slug": active_folder_name},
                    {"slug": active_folder_name.lower()},
                ]
            }
        )
        if not folder:
            return set()
        folder_id = folder["_id"]
        descendants = self.folders.find(
            {
                "$or": [
                    {"ancestors": folder_id},
                    {"ancestors": str(folder_id)},
                    {"parent": folder_id},
                    {"parent": str(folder_id)},
                ]
            },
            {"_id": 1},
        )
        descendant_ids = [document["_id"] for document in descendants]
        return {folder_id, str(folder_id), *descendant_ids, *(str(item) for item in descendant_ids)}

    def expand_graph(
        self, hits: list[SearchHit], limit: int, scope: ContentAccessScope | None = None
    ) -> list[SearchHit]:
        access_scope = scope or ContentAccessScope()
        seen = {hit.note.id for hit in hits}
        expanded = list(hits)
        references: list[str] = []
        for hit in hits:
            references.extend(link for link in hit.note.outgoing_links if link not in seen)
            references.extend(self._extract_wiki_links(hit.note.content))
            backlinks = self.notes.find(
                {
                    "$and": [
                        self._vault_access_filter(access_scope),
                        {"outgoingLinks": {"$in": [hit.note.id, hit.note.slug, hit.note.title]}},
                    ]
                }
            ).limit(5)
            references.extend(str(document["_id"]) for document in backlinks)
        for note in self.resolve_link_notes(references, limit, access_scope):
            if note.id not in seen:
                seen.add(note.id)
                expanded.append(SearchHit(note=note, score=0.5))
            if len(expanded) >= limit:
                break
        return expanded
