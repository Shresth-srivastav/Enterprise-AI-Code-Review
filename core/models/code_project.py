
from django.core.exceptions import ValidationError
from django.db import models

from core.models.base_model import BaseModel
from django.conf import settings

class CodeProject(BaseModel):
    """
    Represents a code project submitted for AI code review.
    Supports direct uploads and GitHub repositories.
    """

    class SourceType(models.TextChoices):
        UPLOAD = "upload", "Direct Upload"
        GITHUB = "github", "GitHub Repository"

    class Language(models.TextChoices):
        PYTHON = "python", "Python"
        JAVASCRIPT = "javascript", "JavaScript"
        MIXED = "mixed", "Python and JavaScript"
    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="code_projects",
    )
    name = models.CharField(max_length=255)

    source_type = models.CharField(
        max_length=20,
        choices=SourceType.choices,
    )

    github_url = models.URLField(
        blank=True,
        default="",
    )

    default_branch = models.CharField(
        max_length=255,
        default="main",
    )

    language = models.CharField(
        max_length=20,
        choices=Language.choices,
    )

    def clean(self):
        super().clean()

        if self.source_type == self.SourceType.GITHUB:
            if not self.github_url:
                raise ValidationError({
                    "github_url": (
                        "A GitHub repository URL is required."
                    )
                })

        elif self.github_url:
            raise ValidationError({
                "github_url": (
                    "GitHub URL is only allowed for GitHub projects."
                )
            })

    def __str__(self) -> str:
        return self.name
