
from rest_framework import serializers

from core.models.code_project import CodeProject


class CodeProjectSerializer(serializers.ModelSerializer):
    """
    Serializer for creating and retrieving code projects.
    Ownership is assigned by the authenticated API view.
    """

    owner_id = serializers.IntegerField(read_only=True)

    class Meta:
        model = CodeProject

        fields = [
            "id",
            "owner_id",
            "name",
            "source_type",
            "github_url",
            "default_branch",
            "language",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "owner_id",
            "created_at",
            "updated_at",
        ]

    def validate(self, attrs):
        source_type = attrs.get("source_type")
        github_url = attrs.get("github_url", "")

        if (
            source_type == CodeProject.SourceType.GITHUB
            and not github_url
        ):
            raise serializers.ValidationError({
                "github_url": "A GitHub repository URL is required."
            })

        if (
            source_type == CodeProject.SourceType.UPLOAD
            and github_url
        ):
            raise serializers.ValidationError({
                "github_url": (
                    "GitHub URL is not allowed for direct-upload projects."
                )
            })

        return attrs
