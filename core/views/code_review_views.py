
from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.exceptions import ValidationError

from django.core.exceptions import ValidationError as DjangoValidationError

from core.models.code_review import CodeReview
from core.serializers.code_review_serializer import (
    CodeReviewSerializer,
    CodeReviewCompletionSerializer,
    CodeReviewFailureSerializer,
)
from core.services.code_review_service import CodeReviewService
from core.permissions.custom_permissions import (
    IsReviewWorker,
    WorkerTokenAuthentication,
)


class CodeReviewListCreateView(generics.ListCreateAPIView):
    """List and create authenticated user's reviews."""

    serializer_class = CodeReviewSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return (
            CodeReview.objects.filter(
                project__owner=self.request.user,
                is_deleted=False,
            )
            .select_related("project")
            .order_by("-created_at")
        )


class CodeReviewDetailView(generics.RetrieveAPIView):
    """Retrieve a review belonging to the authenticated user."""

    serializer_class = CodeReviewSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return CodeReview.objects.filter(
            project__owner=self.request.user,
            is_deleted=False,
        ).select_related("project")


class CodeReviewLifecycleBaseView(generics.GenericAPIView):
    """Base view for authenticated review lifecycle operations."""

    permission_classes = [IsAuthenticated]
    service_class = CodeReviewService

    def get_queryset(self):
        return CodeReview.objects.filter(
            project__owner=self.request.user,
            is_deleted=False,
        ).select_related("project")

    def get_review(self):
        return self.get_object()

    def handle_service_error(self, exc):
        if hasattr(exc, "message_dict"):
            detail = exc.message_dict
        else:
            detail = exc.messages

        raise ValidationError(detail) from exc


class CodeReviewWorkerLifecycleBaseView(
    CodeReviewLifecycleBaseView
):
    """Base view for trusted worker lifecycle operations."""

    authentication_classes = [WorkerTokenAuthentication]
    permission_classes = [IsReviewWorker]

    def get_queryset(self):
        return CodeReview.objects.filter(
            is_deleted=False,
        ).select_related("project")

    def get_worker_id(self):
        return self.request.user.worker_id


class CodeReviewStartView(CodeReviewLifecycleBaseView):
    """Allow project owners to start their pending reviews."""

    def post(self, request, *args, **kwargs):
        review = self.get_review()

        try:
            review = self.service_class().start_review(review)
        except DjangoValidationError as exc:
            self.handle_service_error(exc)

        return Response(
            {
                "success": True,
                "message": "Code review started successfully.",
                "data": CodeReviewSerializer(review).data,
            },
            status=status.HTTP_200_OK,
        )


class CodeReviewCompleteView(
    CodeReviewWorkerLifecycleBaseView
):
    """Allow only the owning worker to complete reviews."""

    serializer_class = CodeReviewCompletionSerializer

    def post(self, request, *args, **kwargs):
        review = self.get_review()

        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            result = self.service_class().complete_review(
                review=review,
                worker_id=self.get_worker_id(),
                **serializer.validated_data,
            )
        except DjangoValidationError as exc:
            self.handle_service_error(exc)

        if result is None:
            return Response(
                {
                    "success": False,
                    "message": (
                        "Worker no longer owns this review. "
                        "The result was not saved."
                    ),
                },
                status=status.HTTP_409_CONFLICT,
            )

        return Response(
            {
                "success": True,
                "message": "Code review completed successfully.",
                "data": CodeReviewSerializer(result).data,
            },
            status=status.HTTP_200_OK,
        )


class CodeReviewFailView(
    CodeReviewWorkerLifecycleBaseView
):
    """Allow only the owning worker to fail reviews."""

    serializer_class = CodeReviewFailureSerializer

    def post(self, request, *args, **kwargs):
        review = self.get_review()

        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            result = self.service_class().fail_review(
                review=review,
                worker_id=self.get_worker_id(),
                **serializer.validated_data,
            )
        except DjangoValidationError as exc:
            self.handle_service_error(exc)

        if result is None:
            return Response(
                {
                    "success": False,
                    "message": (
                        "Worker no longer owns this review. "
                        "The failure result was not saved."
                    ),
                },
                status=status.HTTP_409_CONFLICT,
            )

        return Response(
            {
                "success": True,
                "message": "Code review marked as failed.",
                "data": CodeReviewSerializer(result).data,
            },
            status=status.HTTP_200_OK,
        )
