
from rest_framework import generics
from rest_framework.permissions import IsAuthenticated

from core.models.code_project import CodeProject
from core.serializers.code_project_serializer import CodeProjectSerializer


class CodeProjectListCreateView(generics.ListCreateAPIView):
    """
    List the authenticated user's projects and create new projects.
    """

    serializer_class = CodeProjectSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return CodeProject.objects.filter(
            owner=self.request.user,
            is_deleted=False,
        ).order_by("-created_at")

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)

