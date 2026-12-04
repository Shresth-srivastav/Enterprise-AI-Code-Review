
import uuid
from datetime import timedelta

from django.db.models import F
from django.utils import timezone

from core.models.code_review import CodeReview
from core.repositories.base_repository import BaseRepository


class CodeReviewRepository(BaseRepository[CodeReview]):
    """
    Repository for retrieving and managing code review records.
    """

    def __init__(self) -> None:
        super().__init__(CodeReview)

    def get_by_project(self, project_id):
        return self.model.objects.filter(
            project_id=project_id,
            is_deleted=False,
        ).order_by("-created_at")

    def get_by_status(self, status: str):
        return self.model.objects.filter(
            status=status,
            is_deleted=False,
        ).order_by("-created_at")

    def claim_next_pending_review(
        self,
        worker_id: str | None = None,
    ) -> CodeReview | None:
        """
        Atomically claim one pending AI or hybrid review.

        A conditional UPDATE ensures that two workers cannot
        successfully claim the same pending review.
        This approach is compatible with SQLite.
        """

        if worker_id is None:
            worker_id = str(uuid.uuid4())

        eligible_types = [
            CodeReview.ReviewType.AI,
            CodeReview.ReviewType.HYBRID,
        ]

        review_id = (
            self.model.objects.filter(
                status=CodeReview.Status.PENDING,
                review_type__in=eligible_types,
                is_deleted=False,
            )
            .order_by("created_at", "id")
            .values_list("id", flat=True)
            .first()
        )

        if review_id is None:
            return None

        now = timezone.now()

        updated_count = self.model.objects.filter(
            id=review_id,
            status=CodeReview.Status.PENDING,
            review_type__in=eligible_types,
            is_deleted=False,
        ).update(
            status=CodeReview.Status.RUNNING,
            started_at=now,
            locked_at=now,
            worker_id=worker_id,
            attempt_count=F("attempt_count") + 1,
            error_message="",
            updated_at=now,
        )

        # Another worker may have claimed this review first.
        if updated_count != 1:
            return None

        return self.model.objects.filter(
            id=review_id,
            is_deleted=False,
        ).first()

    def recover_stale_reviews(
        self,
        stale_after_minutes: int = 15,
        max_attempts: int = 3,
    ) -> int:
        """
        Recover reviews that have remained RUNNING beyond
        the configured timeout.

        Reviews below max_attempts are returned to PENDING.
        Reviews that exhausted their attempts are marked FAILED.

        Returns the total number of recovered or failed reviews.
        """

        if stale_after_minutes <= 0:
            raise ValueError(
                "stale_after_minutes must be greater than zero."
            )

        if max_attempts <= 0:
            raise ValueError(
                "max_attempts must be greater than zero."
            )

        now = timezone.now()
        cutoff = now - timedelta(minutes=stale_after_minutes)

        stale_reviews = self.model.objects.filter(
            status=CodeReview.Status.RUNNING,
            is_deleted=False,
            locked_at__lt=cutoff,
        )

        # Permanently fail reviews that have exhausted their attempts.
        failed_count = stale_reviews.filter(
            attempt_count__gte=max_attempts,
        ).update(
            status=CodeReview.Status.FAILED,
            error_message=(
                "Review stopped because the worker did not "
                "complete processing before the recovery timeout. "
                "Maximum attempts reached."
            ),
            completed_at=now,
            locked_at=None,
            worker_id="",
            updated_at=now,
        )

        # Requeue reviews that still have attempts remaining.
        requeued_count = stale_reviews.filter(
            attempt_count__lt=max_attempts,
        ).update(
            status=CodeReview.Status.PENDING,
            started_at=None,
            completed_at=None,
            locked_at=None,
            worker_id="",
            error_message=(
                "Previous worker did not complete this review. "
                "Review has been queued for another attempt."
            ),
            updated_at=now,
        )

        return failed_count + requeued_count
