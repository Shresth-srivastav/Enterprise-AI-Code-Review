
from core.models.code_project import CodeProject
from core.repositories.base_repository import BaseRepository


class CodeProjectRepository(BaseRepository):
    """
    Repository for CodeProject database operations.
    """

    def __init__(self):
        super().__init__(CodeProject)

    def get_by_github_url(self, github_url: str):
        """
        Return a non-deleted project matching its GitHub URL.
        """
        return self.model.objects.filter(
            github_url=github_url,
            is_deleted=False,
        ).first()

    def get_by_name(self, name: str):
        """
        Return a non-deleted project matching its name.
        """
        return self.model.objects.filter(
            name=name,
            is_deleted=False,
        ).first()
