from django.db import models

from core.models.base_model import BaseModel
from core.models.code_project import CodeProject


class CodeReview(BaseModel):
    """
    Stores the results and status of a code review.
    """

    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        RUNNING = "running", "Running"
        COMPLETED = "completed", "Completed"
        FAILED = "failed", "Failed"

    class ReviewType(models.TextChoices):
        STATIC = "static", "Static Analysis"
        AI = "ai", "AI Review"
        HYBRID = "hybrid", "Hybrid Review"

    project = models.ForeignKey(
        CodeProject,
        on_delete=models.CASCADE,
        related_name="reviews",
    )

    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING,
        db_index=True,
    )

    review_type = models.CharField(
        max_length=20,
        choices=ReviewType.choices,
        default=ReviewType.HYBRID,
    )

    source_code = models.TextField()

    corrected_code = models.TextField(
        blank=True,
        default="",
    )

    findings = models.JSONField(
        default=list,
        blank=True,
    )

    summary = models.TextField(
        blank=True,
        default="",
    )

    error_message = models.TextField(
        blank=True,
        default="",
    )

    started_at = models.DateTimeField(
        null=True,
        blank=True,
    )

    completed_at = models.DateTimeField(
        null=True,
        blank=True,
    )

    def __str__(self) -> str:
        return f"Review {self.id} - {self.status}"
