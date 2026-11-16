
from uuid import UUID

from core.models.code_review import CodeReview
from core.repositories.base_repository import BaseRepository


class CodeReviewRepository(BaseRepository[CodeReview]):
    """
    Repository for retrieving and managing code review records.
    """

    def __init__(self) -> None:
        super().__init__(CodeReview)

    def get_by_project(self, project_id: UUID):
        return self.model.objects.filter(
            project_id=project_id,
            is_deleted=False,
        ).order_by("-created_at")

    def get_by_status(self, status: str):
        return self.model.objects.filter(
            status=status,
            is_deleted=False,
        ).order_by("-created_at")
