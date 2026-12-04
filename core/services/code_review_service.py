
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
        """Execute static analysis according to project language."""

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

    def generate_static_summary(self, findings: list) -> str:
        """Generate a summary for static-only reviews."""

        if not findings:
            return (
                "Static analysis completed successfully. "
                "No issues were detected."
            )

        severity_counts = {}

        for finding in findings:
            severity = str(
                finding.get("severity", "info")
            ).lower()

            severity_counts[severity] = (
                severity_counts.get(severity, 0) + 1
            )

        total = len(findings)

        severity_summary = ", ".join(
            f"{count} {severity}"
            for severity, count in severity_counts.items()
        )

        return (
            f"Static analysis completed. "
            f"{total} issue(s) detected: {severity_summary}."
        )

    def start_review(self, review: CodeReview) -> CodeReview:
        """
        Prepare a pending review for background processing.

        STATIC reviews complete immediately.
        AI and HYBRID reviews remain pending for worker processing.
        """

        if review.status != CodeReview.Status.PENDING:
            raise ValidationError(
                "Only pending reviews can be started."
            )

        now = timezone.now()
        static_findings = self.run_static_analysis(review)

        if review.review_type == CodeReview.ReviewType.STATIC:
            summary = self.generate_static_summary(
                static_findings
            )

            return self.review_repository.update(
                review,
                status=CodeReview.Status.COMPLETED,
                started_at=now,
                completed_at=now,
                findings=static_findings,
                corrected_code=review.source_code,
                summary=summary,
                error_message="",
            )

        return self.review_repository.update(
            review,
            findings=static_findings,
            error_message="",
        )

    def complete_review(
        self,
        review: CodeReview,
        corrected_code: str,
        findings: list,
        summary: str,
        worker_id: str,
    ) -> CodeReview | None:
        """
        Complete a review only if the worker still owns it.

        Returns None if the worker has lost ownership.
        """

        if not worker_id:
            raise ValidationError(
                "Worker ID is required to complete a review."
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

        return self.review_repository.update_if_owned(
            review.id,
            worker_id,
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
        worker_id: str,
    ) -> CodeReview | None:
        """
        Mark a review as failed only if the worker still owns it.

        Returns None if the worker has lost ownership.
        """

        if not worker_id:
            raise ValidationError(
                "Worker ID is required to fail a review."
            )

        if not isinstance(error_message, str) or not error_message.strip():
            raise ValidationError(
                "An error message is required."
            )

        now = timezone.now()

        return self.review_repository.update_if_owned(
            review.id,
            worker_id,
            status=CodeReview.Status.FAILED,
            error_message=error_message,
            completed_at=now,
            started_at=review.started_at or now,
        )
