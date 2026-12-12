from types import SimpleNamespace
from unittest import TestCase
from unittest.mock import Mock

from pymongo.errors import NetworkTimeout

from agent.tools.answering import VaultAnsweringMixin


class UsageTest(TestCase):
    def setUp(self):
        self.collection = Mock()
        self.store = VaultAnsweringMixin()
        self.store.db = {"vault_agent_token_usage": self.collection}
        self.final = SimpleNamespace(usage=SimpleNamespace(prompt_tokens=104, completion_tokens=32))

    def test_count_only_measured_tokens(self):
        self.store._count_tokens(SimpleNamespace(usage=None), "answers")
        self.store._count_tokens(self.final, "suggestions")
        self.collection.update_one.assert_called_once()
        key, update = self.collection.update_one.call_args.args
        self.assertRegex(key["_id"], r"^\d{4}-\d{2}-\d{2}$")
        self.assertEqual(update, {"$inc": {"input": 104, "output": 32, "suggestions": 1}})

    def test_metric_failure_does_not_break_answer(self):
        self.collection.update_one.side_effect = NetworkTimeout()
        with self.assertLogs(level="WARNING"):
            self.store._count_tokens(self.final, "answers")
