
from django.contrib import admin
from django.urls import include, path

from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)


urlpatterns = [
    path("admin/", admin.site.urls),

    # Authentication APIs
    path(
        "api/auth/token/",
        TokenObtainPairView.as_view(),
        name="token_obtain_pair",
    ),
    path(
        "api/auth/token/refresh/",
        TokenRefreshView.as_view(),
        name="token_refresh",
    ),
    path(
        "api/",
        include("core.urls.auth_urls"),
    ),

    # Project APIs
    path("api/", include("core.urls.code_project_urls")),

    # Code Review APIs
    path("api/", include("core.urls.code_review_urls")),
]
