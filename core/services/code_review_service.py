
from uuid import UUID

from django.core.exceptions import ValidationError
from django.utils import timezone

from core.models.code_project import CodeProject
from core.models.code_review import CodeReview
from core.repositories.code_project_repository import (
    CodeProjectRepository,
)
from core.repositories.code_review_repository import (
    CodeReviewRepository,
)
from core.engines.analyzer_engine import AnalyzerEngine


class CodeReviewService:
    """
    Orchestrates code review creation, static analysis,
    and lifecycle management.
    """

    def __init__(self) -> None:
        self.project_repository = CodeProjectRepository()
        self.review_repository = CodeReviewRepository()
        self.analyzer_engine = AnalyzerEngine()

    def create_review(
        self,
        project_id: UUID,
        source_code: str,
        review_type: str = CodeReview.ReviewType.HYBRID,
    ) -> CodeReview:

        if not isinstance(source_code, str) or not source_code.strip():
            raise ValidationError({
                "source_code": "Source code cannot be empty."
            })

        valid_review_types = {
            choice
            for choice, _label in CodeReview.ReviewType.choices
        }

        if review_type not in valid_review_types:
            raise ValidationError({
                "review_type": "Invalid review type."
            })

        project = self.project_repository.get_by_id(project_id)

        if project is None:
            raise ValidationError({
                "project_id": "Code project does not exist."
            })

        return self.review_repository.create(
            project=project,
            source_code=source_code,
            review_type=review_type,
        )

    def run_static_analysis(self, review: CodeReview) -> list:
        """
        Execute static analysis according to the project's language.
        """

        if review.review_type == CodeReview.ReviewType.AI:
            return []

        language = review.project.language

        if language == CodeProject.Language.MIXED:
            raise ValidationError({
                "language": (
                    "Static analysis for mixed-language projects "
                    "requires individual file-level language metadata."
                )
            })

        try:
            return self.analyzer_engine.analyze(
                source_code=review.source_code,
                language=language,
            )
        except (ValueError, TypeError) as exc:
            raise ValidationError({
                "analysis": str(exc)
            }) from exc

    def start_review(self, review: CodeReview) -> CodeReview:
        """
        Start a pending review and execute static analysis.
        """

        if review.status != CodeReview.Status.PENDING:
            raise ValidationError(
                "Only pending reviews can be started."
            )

        static_findings = self.run_static_analysis(review)

        return self.review_repository.update(
            review,
            status=CodeReview.Status.RUNNING,
            started_at=timezone.now(),
            findings=static_findings,
            error_message="",
        )

    def complete_review(
        self,
        review: CodeReview,
        corrected_code: str,
        findings: list,
        summary: str,
    ) -> CodeReview:

        if review.status != CodeReview.Status.RUNNING:
            raise ValidationError(
                "Only running reviews can be completed."
            )

        if not isinstance(corrected_code, str):
            raise ValidationError(
                "Corrected code must be a string."
            )

        if not isinstance(findings, list):
            raise ValidationError(
                "Findings must be a list."
            )

        if not isinstance(summary, str):
            raise ValidationError(
                "Summary must be a string."
            )

        existing_findings = (
            review.findings
            if isinstance(review.findings, list)
            else []
        )

        combined_findings = existing_findings + findings

        return self.review_repository.update(
            review,
            status=CodeReview.Status.COMPLETED,
            corrected_code=corrected_code,
            findings=combined_findings,
            summary=summary,
            completed_at=timezone.now(),
            error_message="",
        )

    def fail_review(
        self,
        review: CodeReview,
        error_message: str,
    ) -> CodeReview:

        if review.status not in {
            CodeReview.Status.PENDING,
            CodeReview.Status.RUNNING,
        }:
            raise ValidationError(
                "Only pending or running reviews can fail."
            )

        if not isinstance(error_message, str) or not error_message.strip():
            raise ValidationError(
                "An error message is required."
            )

        now = timezone.now()

        updates = {
            "status": CodeReview.Status.FAILED,
            "error_message": error_message,
            "completed_at": now,
        }

        if review.started_at is None:
            updates["started_at"] = now

        return self.review_repository.update(review, **updates)
