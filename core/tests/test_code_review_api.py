
from rest_framework import status
from rest_framework.test import APITestCase
from django.contrib.auth import get_user_model

from core.models.code_project import CodeProject
from core.models.code_review import CodeReview


User = get_user_model()


class CodeReviewAPITests(APITestCase):

    def setUp(self):
        self.user = User.objects.create_user(
            username="reviewuser",
            password="TestPassword123!",
        )

        self.other_user = User.objects.create_user(
            username="otheruser",
            password="TestPassword123!",
        )

        self.project = CodeProject.objects.create(
            owner=self.user,
            name="Test Project",
            source_type=CodeProject.SourceType.UPLOAD,
            language=CodeProject.Language.PYTHON,
        )

        self.other_project = CodeProject.objects.create(
            owner=self.other_user,
            name="Other Project",
            source_type=CodeProject.SourceType.UPLOAD,
            language=CodeProject.Language.PYTHON,
        )

        self.list_url = "/api/reviews/"

    def test_authenticated_user_can_create_review(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.post(
            self.list_url,
            {
                "project": str(self.project.id),
                "source_code": "print('Hello World')",
                "review_type": CodeReview.ReviewType.HYBRID,
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(
            CodeReview.objects.filter(project=self.project).exists()
        )

    def test_user_cannot_create_review_for_other_users_project(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.post(
            self.list_url,
            {
                "project": str(self.other_project.id),
                "source_code": "print('Hello World')",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_authenticated_user_can_list_own_reviews(self):
        self.client.force_authenticate(user=self.user)

        CodeReview.objects.create(
            project=self.project,
            source_code="print('Hello')",
        )

        response = self.client.get(self.list_url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["count"], 1)

    def test_user_cannot_access_other_users_review(self):
        self.client.force_authenticate(user=self.user)

        other_review = CodeReview.objects.create(
            project=self.other_project,
            source_code="print('Private code')",
        )

        response = self.client.get(
            f"/api/reviews/{other_review.id}/"
        )

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_unauthenticated_user_cannot_list_reviews(self):
        response = self.client.get(self.list_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_empty_source_code_is_rejected(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.post(
            self.list_url,
            {
                "project": str(self.project.id),
                "source_code": "   ",
                "review_type": CodeReview.ReviewType.HYBRID,
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )
        self.assertIn("source_code", response.data["error"])

    def test_invalid_review_type_is_rejected(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.post(
            self.list_url,
            {
                "project": str(self.project.id),
                "source_code": "print('Hello World')",
                "review_type": "invalid_type",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )
        self.assertIn("review_type", response.data["error"])
