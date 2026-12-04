
from django.core.exceptions import ValidationError as DjangoValidationError

from rest_framework import serializers

from core.models.code_review import CodeReview
from core.models.code_project import CodeProject
from core.services.code_review_service import CodeReviewService


class CodeReviewSerializer(serializers.ModelSerializer):
    """
    Serializer for creating and retrieving code reviews.
    Users can create reviews only for their own projects.
    """

    project = serializers.PrimaryKeyRelatedField(
        queryset=CodeProject.objects.none()
    )

    class Meta:
        model = CodeReview
        fields = [
            "id",
            "project",
            "status",
            "review_type",
            "source_code",
            "corrected_code",
            "findings",
            "summary",
            "error_message",
            "started_at",
            "completed_at",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "status",
            "corrected_code",
            "findings",
            "summary",
            "error_message",
            "started_at",
            "completed_at",
            "created_at",
            "updated_at",
        ]

    def get_fields(self):
        fields = super().get_fields()
        request = self.context.get("request")

        if request and request.user.is_authenticated:
            fields["project"].queryset = CodeProject.objects.filter(
                owner=request.user,
                is_deleted=False,
            )

        return fields

    def create(self, validated_data):
        project = validated_data.pop("project")
        source_code = validated_data.pop("source_code")
        review_type = validated_data.pop(
            "review_type",
            CodeReview.ReviewType.HYBRID,
        )

        service = CodeReviewService()

        try:
            return service.create_review(
                project_id=project.id,
                source_code=source_code,
                review_type=review_type,
            )

        except DjangoValidationError as exc:
            detail = (
                exc.message_dict
                if hasattr(exc, "message_dict")
                else exc.messages
            )

            raise serializers.ValidationError(detail) from exc


class CodeReviewCompletionSerializer(serializers.Serializer):
    """
    Validate data required to complete a code review.
    Worker identity is obtained from authentication, not request data.
    """

    corrected_code = serializers.CharField(allow_blank=True)

    findings = serializers.ListField(
        child=serializers.DictField(),
    )

    summary = serializers.CharField(allow_blank=True)


class CodeReviewFailureSerializer(serializers.Serializer):
    """
    Validate data required to fail a code review.
    Worker identity is obtained from authentication, not request data.
    """

    error_message = serializers.CharField(
        allow_blank=False,
        trim_whitespace=True,
    )
