
from unittest.mock import Mock, patch
from uuid import uuid4

from django.test import SimpleTestCase

from core.repositories.code_review_repository import (
    CodeReviewRepository,
)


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
