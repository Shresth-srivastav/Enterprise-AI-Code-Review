
import secrets

from django.conf import settings
from rest_framework.permissions import BasePermission


class IsOwner(BasePermission):
    """
    Allows access only to the owner of a project or review.
    """

    message = "You do not have permission to access this resource."

    def has_object_permission(self, request, view, obj):
        if not request.user or not request.user.is_authenticated:
            return False

        owner_id = getattr(obj, "owner_id", None)

        if owner_id is not None:
            return owner_id == request.user.id

        project = getattr(obj, "project", None)

        return getattr(project, "owner_id", None) == request.user.id


class IsReviewWorker(BasePermission):
    """
    Allow access only to the trusted code review worker.
    """

    message = "Valid worker authentication is required."

    def has_permission(self, request, view):
        provided_token = request.headers.get(
            "X-Code-Review-Worker-Token",
            "",
        )

        expected_token = settings.CODE_REVIEW_WORKER_TOKEN

        if not provided_token or not expected_token:
            return False

        return secrets.compare_digest(
            provided_token,
            expected_token,
        )
