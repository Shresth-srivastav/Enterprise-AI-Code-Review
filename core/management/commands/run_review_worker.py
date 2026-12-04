
import logging
import time
import uuid

from django.core.management.base import BaseCommand

from core.engines.ai_review_engine import AIReviewEngine
from core.models.code_review import CodeReview
from core.repositories.code_review_repository import (
    CodeReviewRepository,
)
from core.services.code_review_service import CodeReviewService


logger = logging.getLogger(__name__)


class Command(BaseCommand):
    help = "Process pending AI and hybrid code reviews."

    RECOVERY_INTERVAL = 60
    STALE_AFTER_MINUTES = 15
    MAX_ATTEMPTS = 3

    def add_arguments(self, parser):
        parser.add_argument(
            "--interval",
            type=float,
            default=2.0,
            help="Polling interval in seconds.",
        )

        parser.add_argument(
            "--once",
            action="store_true",
            help="Process at most one review and then exit.",
        )

    def handle(self, *args, **options):
        interval = options["interval"]
        run_once = options["once"]

        if interval <= 0:
            self.stderr.write(
                self.style.ERROR(
                    "Interval must be greater than zero."
                )
            )
            return

        self.repository = CodeReviewRepository()
        self.service = CodeReviewService()
        self.worker_id = str(uuid.uuid4())
        self.last_recovery_time = 0.0

        self.stdout.write(
            self.style.SUCCESS(
                f"Code review worker started. Worker ID: "
                f"{self.worker_id}"
            )
        )

        try:
            while True:
                try:
                    self.recover_stale_reviews()
                    processed = self.process_next_review()

                except Exception:
                    logger.exception(
                        "Unexpected error while processing review jobs."
                    )

                    self.stderr.write(
                        self.style.ERROR(
                            "Worker encountered an unexpected error. "
                            "Check application logs."
                        )
                    )

                    processed = False

                if run_once:
                    break

                if not processed:
                    time.sleep(interval)

        except KeyboardInterrupt:
            self.stdout.write(
                self.style.WARNING(
                    "Code review worker stopped."
                )
            )

        self.stdout.write(
            self.style.SUCCESS(
                "Worker process exited."
            )
        )

    def recover_stale_reviews(self):
        """Periodically recover reviews abandoned by crashed workers."""

        current_time = time.monotonic()

        if (
            current_time - self.last_recovery_time
            < self.RECOVERY_INTERVAL
        ):
            return

        recovered_count = self.repository.recover_stale_reviews(
            stale_after_minutes=self.STALE_AFTER_MINUTES,
            max_attempts=self.MAX_ATTEMPTS,
        )

        self.last_recovery_time = current_time

        if recovered_count:
            self.stdout.write(
                self.style.WARNING(
                    f"Recovered {recovered_count} stale review(s)."
                )
            )

            logger.warning(
                "Worker %s recovered %s stale review(s).",
                self.worker_id,
                recovered_count,
            )

    def process_next_review(self) -> bool:
        """Claim and process one pending AI or hybrid review."""

        review = self.repository.claim_next_pending_review(
            worker_id=self.worker_id,
        )

        if review is None:
            return False

        self.stdout.write(
            f"Processing review {review.id} "
            f"({review.review_type})."
        )

        try:
            engine = AIReviewEngine()

            ai_result = engine.review(
                source_code=review.source_code,
                language=review.project.language,
            )

            if not isinstance(ai_result, dict):
                raise ValueError(
                    "AI review engine returned an invalid result."
                )

            ai_findings = ai_result.get("findings")
            ai_summary = ai_result.get("summary")
            corrected_code = ai_result.get("corrected_code")

            if not isinstance(ai_findings, list):
                raise ValueError(
                    "AI review findings must be a list."
                )

            if not isinstance(ai_summary, str):
                raise ValueError(
                    "AI review summary must be a string."
                )

            if not isinstance(corrected_code, str):
                raise ValueError(
                    "AI corrected code must be a string."
                )

        except Exception:
            logger.exception(
                "AI analysis failed for review %s.",
                review.id,
            )

            if review.review_type == CodeReview.ReviewType.HYBRID:
                self.complete_hybrid_fallback(review)
            else:
                result = self.service.fail_review(
                    review,
                    "AI analysis failed. "
                    "Check worker logs for details.",
                    worker_id=self.worker_id,
                )

                if result is None:
                    self.log_ownership_lost(review)
                else:
                    self.stderr.write(
                        self.style.ERROR(
                            f"Review {review.id} failed."
                        )
                    )

            return True

        if review.review_type == CodeReview.ReviewType.HYBRID:
            static_count = (
                len(review.findings)
                if isinstance(review.findings, list)
                else 0
            )

            summary = (
                f"{ai_summary} "
                f"Static analysis also detected "
                f"{static_count} issue(s)."
            )
        else:
            summary = ai_summary

        result = self.service.complete_review(
            review=review,
            corrected_code=corrected_code,
            findings=ai_findings,
            summary=summary,
            worker_id=self.worker_id,
        )

        if result is None:
            self.log_ownership_lost(review)
            return True

        self.stdout.write(
            self.style.SUCCESS(
                f"Review {review.id} completed successfully."
            )
        )

        return True

    def complete_hybrid_fallback(
        self,
        review: CodeReview,
    ) -> None:
        """
        Complete a hybrid review with static findings if AI fails.
        """

        static_count = (
            len(review.findings)
            if isinstance(review.findings, list)
            else 0
        )

        summary = (
            "Static analysis completed. "
            f"{static_count} static issue(s) detected. "
            "AI analysis was unavailable or unsuccessful. "
            "Only static analysis findings are included."
        )

        result = self.service.complete_review(
            review=review,
            corrected_code=review.source_code,
            findings=[],
            summary=summary,
            worker_id=self.worker_id,
        )

        if result is None:
            self.log_ownership_lost(review)
            return

        self.stdout.write(
            self.style.WARNING(
                f"Review {review.id} completed with "
                "static findings only."
            )
        )

    def log_ownership_lost(self, review: CodeReview) -> None:
        """Log when this worker no longer owns a review."""

        logger.warning(
            "Worker %s lost ownership of review %s. "
            "The result was not saved.",
            self.worker_id,
            review.id,
        )

        self.stderr.write(
            self.style.WARNING(
                f"Review {review.id} ownership changed. "
                "This worker discarded its result."
            )
        )
