import unittest

from agent.tools.intent import query_intent
from agent.tools.models import ContentAccessScope, SearchOptions
from search_fixtures import Collection, make_store


def ask(title):
    return f"블로그 글 「{title}」의 핵심 내용을 요약해줘."


class ArticleQuestionTest(unittest.TestCase):
    def setUp(self):
        self.store = make_store()
        self.options = SearchOptions(limit=6)

    def test_제목_안의_시간과_출처는_검색조건이_아니다(self):
        title = "오늘 피드에 추가한 기능"
        intent = query_intent(ask(title))
        self.assertFalse(intent.recent)
        self.assertEqual(intent.content_types, {"blog"})
        self.assertEqual(intent.topic, title)

    def test_정확한_제목과_그_후속질문은_대상_글만_참고한다(self):
        original = ask("검색 블로그")
        for question in [original, f"이전 질문의 주제: {original}\n현재 질문: 그 글에서 피드 내용은?"]:
            with self.subTest(question=question):
                hits = self.store.search(question, self.options)
                self.assertEqual([hit.note.id for hit in hits], ["post-1"])
        self.store.qdrant.count.assert_not_called()
        self.store.openai.embeddings.create.assert_not_called()

    def test_비공개_제목이나_없는_제목에_다른_글을_대신하지_않는다(self):
        for title in ["제한된 블로그", "검색 블로그 아님", "미발행 글", "최근 피드", "검색.*"]:
            with self.subTest(title=title):
                self.assertEqual(self.store.search(ask(title), self.options), [])

    def test_승인_권한과_도구_범위를_지킨다(self):
        scope = ContentAccessScope.from_values(allowed_post_ids=["post-private"])
        granted = SearchOptions(limit=6, scope=scope)
        hits = self.store.search(ask("제한된 블로그"), granted)
        self.assertEqual([hit.note.id for hit in hits], ["post-private"])
        self.assertEqual(self.store.search_vault(ask("검색 블로그"), granted), [])

    def test_공개_글의_버튼은_관리자여도_초안을_대상으로_삼지_않는다(self):
        admin = SearchOptions(limit=6, scope=ContentAccessScope.full_access())
        self.assertEqual(self.store.search(ask("미발행 글"), admin), [])

    def test_동명_글을_임의로_고르지_않는다(self):
        self.store.posts = Collection(*[
            {"_id": key, "title": "검색 블로그", "content": "가독", "status": "PUBLISHED"}
            for key in ("one", "two")
        ])
        self.assertEqual(self.store.search(ask("검색 블로그"), self.options), [])

    def test_일반_질문은_기존_검색을_사용한다(self):
        self.assertTrue(query_intent("오늘 블로그와 피드에서 쓴 글을 보여줘").recent)
