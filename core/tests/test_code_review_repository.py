
from unittest.mock import Mock, patch
from uuid import uuid4

from django.contrib.auth import get_user_model
from django.test import SimpleTestCase, TestCase

from core.models.code_project import CodeProject
from core.models.code_review import CodeReview
from core.repositories.code_review_repository import (
    CodeReviewRepository,
)


User = get_user_model()


class CodeReviewRepositoryTests(SimpleTestCase):
    def setUp(self):
        self.repository = CodeReviewRepository()
        self.project_id = uuid4()

    @patch(
        "core.repositories.code_review_repository.CodeReview.objects"
    )
    def test_get_by_project_returns_project_reviews(self, objects):
        expected_reviews = [Mock(), Mock()]
        objects.filter.return_value.order_by.return_value = (
            expected_reviews
        )

        result = self.repository.get_by_project(self.project_id)

        objects.filter.assert_called_once_with(
            project_id=self.project_id,
            is_deleted=False,
        )
        objects.filter.return_value.order_by.assert_called_once_with(
            "-created_at"
        )
        self.assertEqual(result, expected_reviews)

    @patch(
        "core.repositories.code_review_repository.CodeReview.objects"
    )
    def test_get_by_status_returns_matching_reviews(self, objects):
        expected_reviews = [Mock()]
        objects.filter.return_value.order_by.return_value = (
            expected_reviews
        )

        result = self.repository.get_by_status("completed")

        objects.filter.assert_called_once_with(
            status="completed",
            is_deleted=False,
        )
        objects.filter.return_value.order_by.assert_called_once_with(
            "-created_at"
        )
        self.assertEqual(result, expected_reviews)


class CodeReviewJobClaimingTests(TestCase):
    """Tests for database-backed review job claiming."""

    def setUp(self):
        self.repository = CodeReviewRepository()

        self.user = User.objects.create_user(
            username=f"worker_test_{uuid4().hex[:8]}",
            password="TestPassword_123!",
        )

        self.project = CodeProject.objects.create(
            owner=self.user,
            name="Worker Test Project",
            source_type=CodeProject.SourceType.UPLOAD,
            language=CodeProject.Language.PYTHON,
        )

    def create_review(self, review_type):
        return CodeReview.objects.create(
            project=self.project,
            source_code="print('Hello')",
            review_type=review_type,
            status=CodeReview.Status.PENDING,
        )

    def test_claims_pending_ai_review(self):
        review = self.create_review(CodeReview.ReviewType.AI)

        claimed = self.repository.claim_next_pending_review()

        self.assertEqual(claimed.id, review.id)
        self.assertEqual(claimed.status, CodeReview.Status.RUNNING)
        self.assertIsNotNone(claimed.started_at)

    def test_claims_pending_hybrid_review(self):
        review = self.create_review(CodeReview.ReviewType.HYBRID)

        claimed = self.repository.claim_next_pending_review()

        self.assertEqual(claimed.id, review.id)
        self.assertEqual(claimed.status, CodeReview.Status.RUNNING)

    def test_does_not_claim_static_review(self):
        self.create_review(CodeReview.ReviewType.STATIC)

        claimed = self.repository.claim_next_pending_review()

        self.assertIsNone(claimed)

    def test_returns_none_when_no_pending_reviews_exist(self):
        claimed = self.repository.claim_next_pending_review()

        self.assertIsNone(claimed)

    def test_already_claimed_review_cannot_be_claimed_again(self):
        review = self.create_review(CodeReview.ReviewType.AI)

        first_claim = self.repository.claim_next_pending_review()
        second_claim = self.repository.claim_next_pending_review()

        self.assertEqual(first_claim.id, review.id)
        self.assertIsNone(second_claim)

        review.refresh_from_db()

        self.assertEqual(review.status, CodeReview.Status.RUNNING)
