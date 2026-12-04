
from uuid import uuid4

from django.contrib.auth import get_user_model
from django.test import override_settings

from rest_framework import status
from rest_framework.test import APITestCase

from core.models.code_project import CodeProject
from core.models.code_review import CodeReview


User = get_user_model()


@override_settings(CODE_REVIEW_WORKER_TOKEN="test-worker-token")
class CodeReviewLifecycleAPITests(APITestCase):

    def setUp(self):
        self.user = User.objects.create_user(
            username=f"lifecycle_{uuid4().hex[:8]}",
            password="TestPassword123!",
        )

        self.other_user = User.objects.create_user(
            username=f"other_{uuid4().hex[:8]}",
            password="TestPassword123!",
        )

        self.project = CodeProject.objects.create(
            owner=self.user,
            name="Lifecycle Test Project",
            source_type=CodeProject.SourceType.UPLOAD,
            language=CodeProject.Language.PYTHON,
        )

        self.other_project = CodeProject.objects.create(
            owner=self.other_user,
            name="Other Lifecycle Project",
            source_type=CodeProject.SourceType.UPLOAD,
            language=CodeProject.Language.PYTHON,
        )

        self.review = CodeReview.objects.create(
            project=self.project,
            source_code="print('Hello World')",
            status=CodeReview.Status.PENDING,
        )

        self.start_url = f"/api/reviews/{self.review.id}/start/"
        self.complete_url = f"/api/reviews/{self.review.id}/complete/"
        self.fail_url = f"/api/reviews/{self.review.id}/fail/"

        self.worker_id = "api-test-worker-001"

        self.worker_headers = {
            "HTTP_X_CODE_REVIEW_WORKER_TOKEN": "test-worker-token",
            "HTTP_X_CODE_REVIEW_WORKER_ID": self.worker_id,
        }

    def prepare_running_review(self):
        self.review.status = CodeReview.Status.RUNNING
        self.review.worker_id = self.worker_id
        self.review.locked_at = __import__(
            "django.utils.timezone",
            fromlist=["now"],
        ).now()
        self.review.started_at = self.review.locked_at

        self.review.save(
            update_fields=[
                "status",
                "worker_id",
                "locked_at",
                "started_at",
            ]
        )

    # OWNER LIFECYCLE TESTS

    def test_authenticated_user_can_start_review(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.post(self.start_url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.review.refresh_from_db()
        self.assertEqual(self.review.status, CodeReview.Status.PENDING)
        self.assertIsNone(self.review.started_at)

    def test_user_cannot_start_other_users_review(self):
        self.client.force_authenticate(user=self.user)

        other_review = CodeReview.objects.create(
            project=self.other_project,
            source_code="print('Private code')",
        )

        response = self.client.post(
            f"/api/reviews/{other_review.id}/start/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND,
        )

    def test_unauthenticated_user_cannot_start_review(self):
        response = self.client.post(self.start_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_running_review_cannot_be_started_again(self):
        self.client.force_authenticate(user=self.user)
        self.review.status = CodeReview.Status.RUNNING
        self.review.save(update_fields=["status"])

        response = self.client.post(self.start_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

    # WORKER COMPLETION TESTS

    def test_worker_can_complete_review(self):
        self.prepare_running_review()
        self.client.credentials(**self.worker_headers)

        response = self.client.post(
            self.complete_url,
            {
                "corrected_code": "print('Hello World')",
                "findings": [
                    {
                        "severity": "low",
                        "message": "Test finding",
                    }
                ],
                "summary": "Review completed successfully.",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
            response.data,
        )

        self.review.refresh_from_db()
        self.assertEqual(
            self.review.status,
            CodeReview.Status.COMPLETED,
        )
        self.assertIsNotNone(self.review.completed_at)
        self.assertEqual(self.review.worker_id, "")
        self.assertIsNone(self.review.locked_at)

    def test_worker_cannot_complete_review_without_token(self):
        self.prepare_running_review()

        response = self.client.post(
            self.complete_url,
            {
                "corrected_code": "print('Hello')",
                "findings": [],
                "summary": "Completed.",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_worker_cannot_complete_review_with_invalid_token(self):
        self.prepare_running_review()

        self.client.credentials(
            HTTP_X_CODE_REVIEW_WORKER_TOKEN="invalid-token",
            HTTP_X_CODE_REVIEW_WORKER_ID=self.worker_id,
        )

        response = self.client.post(
            self.complete_url,
            {
                "corrected_code": "print('Hello')",
                "findings": [],
                "summary": "Completed.",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_pending_review_cannot_be_completed(self):
        self.client.credentials(**self.worker_headers)

        response = self.client.post(
            self.complete_url,
            {
                "corrected_code": "print('Hello')",
                "findings": [],
                "summary": "Completed.",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_409_CONFLICT,
        )

    def test_different_worker_cannot_complete_review(self):
        self.prepare_running_review()

        self.client.credentials(
            HTTP_X_CODE_REVIEW_WORKER_TOKEN="test-worker-token",
            HTTP_X_CODE_REVIEW_WORKER_ID="different-worker",
        )

        response = self.client.post(
            self.complete_url,
            {
                "corrected_code": "print('wrong')",
                "findings": [],
                "summary": "Wrong worker.",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_409_CONFLICT,
        )

    # WORKER FAILURE TESTS

    def test_worker_can_fail_review(self):
        self.prepare_running_review()
        self.client.credentials(**self.worker_headers)

        response = self.client.post(
            self.fail_url,
            {"error_message": "Review engine failed."},
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
            response.data,
        )

        self.review.refresh_from_db()
        self.assertEqual(
            self.review.status,
            CodeReview.Status.FAILED,
        )
        self.assertEqual(
            self.review.error_message,
            "Review engine failed.",
        )
        self.assertEqual(self.review.worker_id, "")
        self.assertIsNone(self.review.locked_at)

    def test_worker_cannot_fail_review_without_token(self):
        self.prepare_running_review()

        response = self.client.post(
            self.fail_url,
            {"error_message": "Review engine failed."},
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_worker_cannot_fail_review_with_invalid_token(self):
        self.prepare_running_review()

        self.client.credentials(
            HTTP_X_CODE_REVIEW_WORKER_TOKEN="invalid-token",
            HTTP_X_CODE_REVIEW_WORKER_ID=self.worker_id,
        )

        response = self.client.post(
            self.fail_url,
            {"error_message": "Review engine failed."},
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_different_worker_cannot_fail_review(self):
        self.prepare_running_review()

        self.client.credentials(
            HTTP_X_CODE_REVIEW_WORKER_TOKEN="test-worker-token",
            HTTP_X_CODE_REVIEW_WORKER_ID="different-worker",
        )

        response = self.client.post(
            self.fail_url,
            {"error_message": "Wrong worker failure."},
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_409_CONFLICT,
        )
