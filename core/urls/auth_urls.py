
from django.urls import path

from core.views.auth_views import RegisterView, CurrentUserView


urlpatterns = [
    path(
        "auth/register/",
        RegisterView.as_view(),
        name="register",
    ),
    path(
        "auth/me/",
        CurrentUserView.as_view(),
        name="current_user",
    ),
]
