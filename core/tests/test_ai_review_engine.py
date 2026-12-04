
import json
from unittest.mock import MagicMock, patch

from django.test import SimpleTestCase
from google.genai import errors

from core.engines.ai_review_engine import AIReviewEngine


class AIReviewEngineTests(SimpleTestCase):
    """Unit tests for Gemini Interactions API code review engine."""

    def setUp(self):
        self.engine = AIReviewEngine.__new__(AIReviewEngine)

        self.engine.client = MagicMock()
        self.engine.model = "test-model"
        self.engine.thinking_level = "medium"

        self.source_code = "password = 'admin123'"

        self.valid_response = {
            "findings": [
                {
                    "rule_id": "AI001",
                    "severity": "high",
                    "category": "security",
                    "message": "Hardcoded password detected.",
                    "file_path": "",
                    "line": 1,
                    "column": 0,
                    "recommendation": "Use environment variables.",
                    "code_snippet": self.source_code,
                }
            ],
            "summary": "One security issue detected.",
            "corrected_code": (
                "import os\npassword = os.getenv('PASSWORD')"
            ),
        }

    def mock_interaction(self, result):
        interaction = MagicMock()
        interaction.output_text = json.dumps(result)
        return interaction

    def test_review_returns_valid_result(self):
        interaction = self.mock_interaction(self.valid_response)

        self.engine.client.interactions.create.return_value = interaction

        result = self.engine.review(
            self.source_code,
            "python",
            "test.py",
        )

        self.assertEqual(len(result["findings"]), 1)
        self.assertEqual(result["findings"][0]["rule_id"], "AI001")
        self.assertEqual(result["findings"][0]["file_path"], "test.py")
        self.assertEqual(result["summary"], self.valid_response["summary"])

        self.engine.client.interactions.create.assert_called_once()

        call_kwargs = (
            self.engine.client.interactions.create.call_args.kwargs
        )

        self.assertEqual(call_kwargs["model"], "test-model")
        self.assertIs(call_kwargs["store"], False)
        self.assertNotIn(
            "response_mime_type",
            call_kwargs,
        )

    def test_review_rejects_empty_source_code(self):
        with self.assertRaises(ValueError):
            self.engine.review("", "python")

    def test_review_rejects_invalid_language(self):
        with self.assertRaises(ValueError):
            self.engine.review(self.source_code, "")

    def test_parse_response_rejects_invalid_json(self):
        with self.assertRaises(ValueError):
            AIReviewEngine._parse_response("not valid json")

    def test_parse_response_rejects_non_object_json(self):
        with self.assertRaises(ValueError):
            AIReviewEngine._parse_response('["invalid"]')

    def test_validate_result_rejects_missing_findings(self):
        result = {
            "summary": "Summary",
            "corrected_code": "print('hello')",
        }

        with self.assertRaises(ValueError):
            AIReviewEngine._validate_result(
                result,
                self.source_code,
                "test.py",
            )

    def test_validate_result_rejects_invalid_severity(self):
        result = self.valid_response.copy()
        result["findings"] = [
            {
                **self.valid_response["findings"][0],
                "severity": "urgent",
            }
        ]

        with self.assertRaises(ValueError):
            AIReviewEngine._validate_result(
                result,
                self.source_code,
                "test.py",
            )

    def test_validate_result_rejects_invalid_line_number(self):
        result = self.valid_response.copy()
        result["findings"] = [
            {
                **self.valid_response["findings"][0],
                "line": 100,
            }
        ]

        with self.assertRaises(ValueError):
            AIReviewEngine._validate_result(
                result,
                self.source_code,
                "test.py",
            )

    def test_validate_result_rejects_boolean_line_number(self):
        result = self.valid_response.copy()
        result["findings"] = [
            {
                **self.valid_response["findings"][0],
                "line": True,
            }
        ]

        with self.assertRaises(ValueError):
            AIReviewEngine._validate_result(
                result,
                self.source_code,
                "test.py",
            )

    def test_review_retries_temporary_api_error(self):
        interaction = self.mock_interaction(self.valid_response)

        temporary_error = errors.ServerError(
            503,
            {
                "error": {
                    "code": 503,
                    "message": "Temporary service unavailability.",
                    "status": "UNAVAILABLE",
                }
            },
        )

        self.engine.client.interactions.create.side_effect = [
            temporary_error,
            interaction,
        ]

        with patch("core.engines.ai_review_engine.time.sleep"):
            result = self.engine.review(
                self.source_code,
                "python",
                "test.py",
            )

        self.assertEqual(result["findings"][0]["rule_id"], "AI001")

        self.assertEqual(
            self.engine.client.interactions.create.call_count,
            2,
        )
