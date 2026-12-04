
import secrets

from django.conf import settings

from rest_framework.authentication import BaseAuthentication
from rest_framework.exceptions import AuthenticationFailed
from rest_framework.permissions import BasePermission


class WorkerPrincipal:
    """Represents an authenticated code review worker."""

    is_authenticated = True
    is_anonymous = False

    def __init__(self, worker_id):
        self.worker_id = worker_id


class WorkerTokenAuthentication(BaseAuthentication):
    """Authenticate trusted workers using a secret token and worker ID."""

    def authenticate(self, request):
        provided_token = request.headers.get(
            "X-Code-Review-Worker-Token",
            "",
        )

        worker_id = request.headers.get(
            "X-Code-Review-Worker-ID",
            "",
        ).strip()

        expected_token = getattr(
            settings,
            "CODE_REVIEW_WORKER_TOKEN",
            "",
        )

        if not provided_token:
            raise AuthenticationFailed(
                "Worker authentication token is required."
            )

        if not expected_token:
            raise AuthenticationFailed(
                "Worker authentication is not configured."
            )

        if not secrets.compare_digest(
            provided_token,
            expected_token,
        ):
            raise AuthenticationFailed("Invalid worker token.")

        if not worker_id:
            raise AuthenticationFailed(
                "Worker ID is required."
            )

        return WorkerPrincipal(worker_id), provided_token

    def authenticate_header(self, request):
        return "X-Code-Review-Worker-Token"


class IsOwner(BasePermission):
    """Allow access only to the owner of a project or review."""

    message = "You do not have permission to access this resource."

    def has_object_permission(self, request, view, obj):
        if not request.user or not request.user.is_authenticated:
            return False

        owner_id = getattr(obj, "owner_id", None)

        if owner_id is not None:
            return owner_id == request.user.id

        project = getattr(obj, "project", None)

        return (
            getattr(project, "owner_id", None)
            == request.user.id
        )


class IsReviewWorker(BasePermission):
    """Allow access only to an authenticated review worker."""

    message = "Valid worker authentication is required."

    def has_permission(self, request, view):
        return (
            isinstance(request.user, WorkerPrincipal)
            and request.user.is_authenticated
            and bool(request.user.worker_id)
        )
