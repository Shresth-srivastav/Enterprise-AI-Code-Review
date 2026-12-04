
from uuid import uuid4

from django.contrib.auth import get_user_model
from django.core.exceptions import ValidationError
from django.test import TestCase
from django.utils import timezone

from core.models.code_project import CodeProject
from core.models.code_review import CodeReview
from core.services.code_review_service import CodeReviewService


User = get_user_model()


class CodeReviewServiceTests(TestCase):
    """Tests for code review creation and lifecycle management."""

    def setUp(self):
        self.service = CodeReviewService()

        self.user = User.objects.create_user(
            username=f"testuser_{uuid4().hex[:8]}",
            password="TestPassword_123!",
        )

        self.project = CodeProject.objects.create(
            owner=self.user,
            name="Test Project",
            source_type=CodeProject.SourceType.UPLOAD,
            language=CodeProject.Language.PYTHON,
        )

        self.source_code = "print('Hello, World!')"
        self.worker_id = "test-worker-001"

        self.review = CodeReview.objects.create(
            project=self.project,
            source_code=self.source_code,
            review_type=CodeReview.ReviewType.HYBRID,
            status=CodeReview.Status.PENDING,
        )

    def prepare_running_review(self):
        """Prepare a review owned by the test worker."""

        self.review.status = CodeReview.Status.RUNNING
        self.review.worker_id = self.worker_id
        self.review.locked_at = timezone.now()
        self.review.started_at = timezone.now()

        self.review.save(
            update_fields=[
                "status",
                "worker_id",
                "locked_at",
                "started_at",
            ]
        )

    # --------------------------------------------------
    # REVIEW CREATION
    # --------------------------------------------------

    def test_create_review_creates_pending_review(self):
        result = self.service.create_review(
            project_id=self.project.id,
            source_code=self.source_code,
        )

        self.assertIsInstance(result, CodeReview)
        self.assertEqual(result.project, self.project)
        self.assertEqual(result.source_code, self.source_code)
        self.assertEqual(
            result.review_type,
            CodeReview.ReviewType.HYBRID,
        )
        self.assertEqual(result.status, CodeReview.Status.PENDING)

    def test_create_review_rejects_missing_project(self):
        with self.assertRaises(ValidationError):
            self.service.create_review(
                project_id=uuid4(),
                source_code=self.source_code,
            )

    def test_create_review_rejects_empty_source_code(self):
        with self.assertRaises(ValidationError):
            self.service.create_review(
                project_id=self.project.id,
                source_code="   ",
            )

    def test_create_review_rejects_invalid_review_type(self):
        with self.assertRaises(ValidationError):
            self.service.create_review(
                project_id=self.project.id,
                source_code=self.source_code,
                review_type="invalid",
            )

    # --------------------------------------------------
    # STATIC ANALYSIS INTEGRATION
    # --------------------------------------------------

    def test_start_review_detects_python_eval(self):
        self.review.source_code = "result = eval(user_input)"
        self.review.save(update_fields=["source_code"])

        result = self.service.start_review(self.review)

        self.assertEqual(result.status, CodeReview.Status.PENDING)

        self.assertTrue(
            any(
                finding.get("rule_id") == "PY002"
                for finding in result.findings
            )
        )

        self.review.refresh_from_db()

        self.assertTrue(
            any(
                finding.get("rule_id") == "PY002"
                for finding in self.review.findings
            )
        )

    def test_start_review_detects_javascript_eval(self):
        self.project.language = CodeProject.Language.JAVASCRIPT
        self.project.save(update_fields=["language"])

        self.review.source_code = "const result = eval(userInput);"
        self.review.save(update_fields=["source_code"])

        result = self.service.start_review(self.review)

        self.assertEqual(result.status, CodeReview.Status.PENDING)

        self.assertTrue(
            any(
                finding.get("rule_id") == "JS002"
                for finding in result.findings
            )
        )

    def test_ai_review_skips_static_analysis(self):
        self.review.review_type = CodeReview.ReviewType.AI
        self.review.source_code = "result = eval(user_input)"
        self.review.save(update_fields=["review_type", "source_code"])

        result = self.service.start_review(self.review)

        self.assertEqual(result.status, CodeReview.Status.PENDING)
        self.assertEqual(result.findings, [])

    def test_mixed_language_static_analysis_is_rejected(self):
        self.project.language = CodeProject.Language.MIXED
        self.project.save(update_fields=["language"])

        with self.assertRaises(ValidationError):
            self.service.start_review(self.review)

        self.review.refresh_from_db()

        self.assertEqual(
            self.review.status,
            CodeReview.Status.PENDING,
        )

    # --------------------------------------------------
    # REVIEW START
    # --------------------------------------------------

    def test_start_review_keeps_ai_hybrid_review_pending(self):
        result = self.service.start_review(self.review)

        self.assertEqual(result.status, CodeReview.Status.PENDING)
        self.assertIsNone(result.started_at)
        self.assertEqual(result.error_message, "")

    def test_start_review_rejects_non_pending_review(self):
        self.review.status = CodeReview.Status.RUNNING

        with self.assertRaises(ValidationError):
            self.service.start_review(self.review)

    def test_start_review_rejects_completed_review(self):
        self.review.status = CodeReview.Status.COMPLETED
        self.review.save(update_fields=["status"])

        with self.assertRaises(ValidationError):
            self.service.start_review(self.review)

    def test_start_review_rejects_failed_review(self):
        self.review.status = CodeReview.Status.FAILED
        self.review.save(update_fields=["status"])

        with self.assertRaises(ValidationError):
            self.service.start_review(self.review)

    # --------------------------------------------------
    # REVIEW COMPLETION
    # --------------------------------------------------

    def test_complete_review_saves_results(self):
        self.prepare_running_review()

        findings = [
            {
                "severity": "high",
                "message": "Potential issue detected.",
            }
        ]

        result = self.service.complete_review(
            review=self.review,
            corrected_code="print('Hello, World!')",
            findings=findings,
            summary="Review completed.",
            worker_id=self.worker_id,
        )

        self.assertIsNotNone(result)
        self.assertEqual(result.status, CodeReview.Status.COMPLETED)
        self.assertEqual(
            result.corrected_code,
            "print('Hello, World!')",
        )
        self.assertEqual(result.findings, findings)
        self.assertEqual(result.summary, "Review completed.")
        self.assertIsNotNone(result.completed_at)
        self.assertIsNone(result.locked_at)
        self.assertEqual(result.worker_id, "")

    def test_complete_review_preserves_static_findings(self):
        static_findings = [
            {
                "rule_id": "PY002",
                "severity": "high",
                "message": "Use of eval detected.",
            }
        ]

        self.prepare_running_review()

        self.review.findings = static_findings
        self.review.save(update_fields=["findings"])

        ai_findings = [
            {
                "severity": "medium",
                "message": "AI detected another issue.",
            }
        ]

        result = self.service.complete_review(
            review=self.review,
            corrected_code=self.source_code,
            findings=ai_findings,
            summary="Hybrid review completed.",
            worker_id=self.worker_id,
        )

        self.assertIsNotNone(result)
        self.assertEqual(
            result.findings,
            static_findings + ai_findings,
        )

    def test_complete_review_rejects_non_running_review(self):
        result = self.service.complete_review(
            review=self.review,
            corrected_code="print('Hello')",
            findings=[],
            summary="Completed.",
            worker_id=self.worker_id,
        )

        self.assertIsNone(result)

    def test_complete_review_rejects_missing_worker_id(self):
        self.prepare_running_review()

        with self.assertRaises(ValidationError):
            self.service.complete_review(
                review=self.review,
                corrected_code="print('Hello')",
                findings=[],
                summary="Completed.",
                worker_id="",
            )

    def test_complete_review_rejects_invalid_findings(self):
        self.prepare_running_review()

        with self.assertRaises(ValidationError):
            self.service.complete_review(
                review=self.review,
                corrected_code="print('Hello')",
                findings="not a list",
                summary="Completed.",
                worker_id=self.worker_id,
            )

    def test_complete_review_rejects_invalid_corrected_code(self):
        self.prepare_running_review()

        with self.assertRaises(ValidationError):
            self.service.complete_review(
                review=self.review,
                corrected_code=None,
                findings=[],
                summary="Completed.",
                worker_id=self.worker_id,
            )

    def test_complete_review_rejects_invalid_summary(self):
        self.prepare_running_review()

        with self.assertRaises(ValidationError):
            self.service.complete_review(
                review=self.review,
                corrected_code="print('Hello')",
                findings=[],
                summary=None,
                worker_id=self.worker_id,
            )

    def test_old_worker_cannot_complete_review_owned_by_new_worker(self):
        self.prepare_running_review()

        self.review.worker_id = "new-worker-002"
        self.review.save(update_fields=["worker_id"])

        result = self.service.complete_review(
            review=self.review,
            corrected_code="print('old worker result')",
            findings=[],
            summary="Old worker result.",
            worker_id=self.worker_id,
        )

        self.assertIsNone(result)

        self.review.refresh_from_db()

        self.assertEqual(self.review.status, CodeReview.Status.RUNNING)
        self.assertEqual(self.review.worker_id, "new-worker-002")
        self.assertEqual(self.review.corrected_code, "")

    # --------------------------------------------------
    # REVIEW FAILURE
    # --------------------------------------------------

    def test_fail_review_rejects_pending_review(self):
        result = self.service.fail_review(
            review=self.review,
            error_message="Review engine failed.",
            worker_id=self.worker_id,
        )

        self.assertIsNone(result)

        self.review.refresh_from_db()
        self.assertEqual(self.review.status, CodeReview.Status.PENDING)

    def test_fail_review_from_running_sets_timestamps(self):
        self.prepare_running_review()

        result = self.service.fail_review(
            review=self.review,
            error_message="Review engine failed.",
            worker_id=self.worker_id,
        )

        self.assertIsNotNone(result)
        self.assertEqual(result.status, CodeReview.Status.FAILED)
        self.assertEqual(
            result.error_message,
            "Review engine failed.",
        )
        self.assertIsNotNone(result.started_at)
        self.assertIsNotNone(result.completed_at)
        self.assertIsNone(result.locked_at)
        self.assertEqual(result.worker_id, "")

    def test_fail_review_preserves_started_at(self):
        self.prepare_running_review()
        original_started_at = self.review.started_at

        result = self.service.fail_review(
            review=self.review,
            error_message="Processing failed.",
            worker_id=self.worker_id,
        )

        self.assertIsNotNone(result)
        self.assertEqual(result.status, CodeReview.Status.FAILED)
        self.assertEqual(result.started_at, original_started_at)
        self.assertIsNotNone(result.completed_at)

    def test_fail_review_rejects_completed_review(self):
        self.review.status = CodeReview.Status.COMPLETED
        self.review.save(update_fields=["status"])

        result = self.service.fail_review(
            review=self.review,
            error_message="Failure",
            worker_id=self.worker_id,
        )

        self.assertIsNone(result)

    def test_fail_review_rejects_already_failed_review(self):
        self.review.status = CodeReview.Status.FAILED
        self.review.save(update_fields=["status"])

        result = self.service.fail_review(
            review=self.review,
            error_message="Another failure.",
            worker_id=self.worker_id,
        )

        self.assertIsNone(result)

    def test_fail_review_rejects_empty_error_message(self):
        self.prepare_running_review()

        with self.assertRaises(ValidationError):
            self.service.fail_review(
                review=self.review,
                error_message="   ",
                worker_id=self.worker_id,
            )

    def test_old_worker_cannot_fail_review_owned_by_new_worker(self):
        self.prepare_running_review()

        self.review.worker_id = "new-worker-002"
        self.review.save(update_fields=["worker_id"])

        result = self.service.fail_review(
            review=self.review,
            error_message="Old worker failure.",
            worker_id=self.worker_id,
        )

        self.assertIsNone(result)

        self.review.refresh_from_db()

        self.assertEqual(self.review.status, CodeReview.Status.RUNNING)
        self.assertEqual(self.review.worker_id, "new-worker-002")
