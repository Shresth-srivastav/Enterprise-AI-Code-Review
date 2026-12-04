
from unittest.mock import patch

from django.test import TestCase, override_settings
from django.contrib.auth import get_user_model
from django.core.management import call_command

from core.models.code_project import CodeProject
from core.models.code_review import CodeReview
from core.repositories.code_review_repository import (
    CodeReviewRepository,
)


User = get_user_model()


@override_settings(GEMINI_API_KEY="test-api-key")
class ReviewWorkerTests(TestCase):

    def setUp(self):
        self.user = User.objects.create_user(
            username="worker_test_user",
            password="TestPassword_123!",
        )

        self.project = CodeProject.objects.create(
            owner=self.user,
            name="Worker Test Project",
            source_type=CodeProject.SourceType.UPLOAD,
            language=CodeProject.Language.PYTHON,
        )

        self.repository = CodeReviewRepository()

    def create_review(self, review_type):
        return CodeReview.objects.create(
            project=self.project,
            source_code="password = 'admin123'\nprint(password)",
            review_type=review_type,
            status=CodeReview.Status.PENDING,
        )

    @patch("core.management.commands.run_review_worker.AIReviewEngine")
    def test_ai_review_is_completed_successfully(self, engine_class):
        review = self.create_review(CodeReview.ReviewType.AI)

        engine_class.return_value.review.return_value = {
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
                    "code_snippet": "password = 'admin123'",
                }
            ],
            "summary": "One security issue detected.",
            "corrected_code": "import os\npassword = os.getenv('PASSWORD')",
        }

        call_command("run_review_worker", once=True)

        review.refresh_from_db()

        self.assertEqual(
            review.status,
            CodeReview.Status.COMPLETED,
        )
        self.assertEqual(len(review.findings), 1)
        self.assertIn("security issue", review.summary.lower())
        self.assertTrue(review.corrected_code)

    @patch("core.management.commands.run_review_worker.AIReviewEngine")
    def test_hybrid_review_preserves_static_findings(self, engine_class):
        review = self.create_review(CodeReview.ReviewType.HYBRID)

        review.findings = [
            {
                "rule_id": "PY002",
                "severity": "high",
                "category": "security",
                "message": "Use of eval() detected.",
                "file_path": "",
                "line": 2,
                "column": 0,
                "recommendation": "Avoid eval().",
                "code_snippet": "result = eval(user_input)",
            }
        ]
        review.save(update_fields=["findings"])

        engine_class.return_value.review.return_value = {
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
                    "code_snippet": "password = 'admin123'",
                }
            ],
            "summary": "AI analysis completed.",
            "corrected_code": "print('safe')",
        }

        call_command("run_review_worker", once=True)

        review.refresh_from_db()

        self.assertEqual(
            review.status,
            CodeReview.Status.COMPLETED,
        )
        self.assertEqual(len(review.findings), 2)

        rule_ids = {
            finding["rule_id"]
            for finding in review.findings
        }

        self.assertEqual(rule_ids, {"PY002", "AI001"})

    @patch("core.management.commands.run_review_worker.AIReviewEngine")
    def test_ai_failure_marks_ai_review_failed(self, engine_class):
        review = self.create_review(CodeReview.ReviewType.AI)

        engine_class.return_value.review.side_effect = RuntimeError(
            "Gemini API request failed: 503"
        )

        call_command("run_review_worker", once=True)

        review.refresh_from_db()

        self.assertEqual(
            review.status,
            CodeReview.Status.FAILED,
        )
        self.assertIn("AI analysis failed", review.error_message)

    @patch("core.management.commands.run_review_worker.AIReviewEngine")
    def test_hybrid_failure_preserves_static_findings(self, engine_class):
        review = self.create_review(CodeReview.ReviewType.HYBRID)

        static_finding = {
            "rule_id": "PY002",
            "severity": "high",
            "category": "security",
            "message": "Static finding preserved.",
            "file_path": "",
            "line": 2,
            "column": 0,
            "recommendation": "Avoid unsafe code.",
            "code_snippet": "result = eval(user_input)",
        }

        review.findings = [static_finding]
        review.save(update_fields=["findings"])

        engine_class.return_value.review.side_effect = RuntimeError(
            "Gemini API request failed: 503"
        )

        call_command("run_review_worker", once=True)

        review.refresh_from_db()

        self.assertEqual(
            review.status,
            CodeReview.Status.COMPLETED,
        )
        self.assertEqual(review.findings, [static_finding])
        self.assertIn("AI analysis was unavailable", review.summary)
        self.assertEqual(review.corrected_code, review.source_code)
        self.assertIsNone(review.locked_at)
        self.assertEqual(review.worker_id, "")

    
    @patch("core.management.commands.run_review_worker.AIReviewEngine")
    def test_once_processes_only_one_review(self, engine_class):
        first_review = self.create_review(
            CodeReview.ReviewType.AI
        )
        second_review = self.create_review(
            CodeReview.ReviewType.AI
        )

        engine_class.return_value.review.return_value = {
            "findings": [],
            "summary": "No issues detected.",
            "corrected_code": "print('safe')",
        }

        call_command("run_review_worker", once=True)

        first_review.refresh_from_db()
        second_review.refresh_from_db()

        completed_count = CodeReview.objects.filter(
            id__in=[first_review.id, second_review.id],
            status=CodeReview.Status.COMPLETED,
        ).count()

        pending_count = CodeReview.objects.filter(
            id__in=[first_review.id, second_review.id],
            status=CodeReview.Status.PENDING,
        ).count()

        self.assertEqual(completed_count, 1)
        self.assertEqual(pending_count, 1)
        engine_class.return_value.review.assert_called_once()

        # Both reviews should have no active worker lock
        for review in [first_review, second_review]:
            self.assertIsNone(review.locked_at)
            self.assertEqual(review.worker_id, "")
