
from unittest.mock import Mock, patch

from django.test import SimpleTestCase

from core.models.code_project import CodeProject
from core.repositories.code_project_repository import (
    CodeProjectRepository,
)


class CodeProjectRepositoryTests(SimpleTestCase):

    def setUp(self):
        self.repository = CodeProjectRepository()

    def test_repository_uses_code_project_model(self):
        self.assertIs(self.repository.model, CodeProject)

    @patch("core.repositories.code_project_repository.CodeProject.objects")
    def test_get_by_github_url_returns_matching_project(self, objects):
        expected_project = Mock()
        objects.filter.return_value.first.return_value = expected_project

        result = self.repository.get_by_github_url(
            "https://github.com/example/project"
        )

        objects.filter.assert_called_once_with(
            github_url="https://github.com/example/project",
            is_deleted=False,
        )
        self.assertIs(result, expected_project)

    @patch("core.repositories.code_project_repository.CodeProject.objects")
    def test_get_by_github_url_returns_none_when_missing(self, objects):
        objects.filter.return_value.first.return_value = None

        result = self.repository.get_by_github_url(
            "https://github.com/example/missing"
        )

        self.assertIsNone(result)

    @patch("core.repositories.code_project_repository.CodeProject.objects")
    def test_get_by_name_returns_matching_project(self, objects):
        expected_project = Mock()
        objects.filter.return_value.first.return_value = expected_project

        result = self.repository.get_by_name("Test Project")

        objects.filter.assert_called_once_with(
            name="Test Project",
            is_deleted=False,
        )
        self.assertIs(result, expected_project)

    @patch("core.repositories.code_project_repository.CodeProject.objects")
    def test_get_by_name_returns_none_when_missing(self, objects):
        objects.filter.return_value.first.return_value = None

        result = self.repository.get_by_name("Missing Project")

        self.assertIsNone(result)
