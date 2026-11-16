
from django.urls import path

from core.views.code_project_views import CodeProjectListCreateView


urlpatterns = [
    path(
        "projects/",
        CodeProjectListCreateView.as_view(),
        name="project-list-create",
    ),
]
