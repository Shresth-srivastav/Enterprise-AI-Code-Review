
from django.urls import path

from core.views.code_review_views import (
    CodeReviewListCreateView,
    CodeReviewDetailView,
    CodeReviewStartView,
    CodeReviewCompleteView,
    CodeReviewFailView,
)

urlpatterns = [
    path(
        "reviews/",
        CodeReviewListCreateView.as_view(),
        name="review-list-create",
    ),
    path(
        "reviews/<uuid:pk>/start/",
        CodeReviewStartView.as_view(),
        name="review-start",
    ),
    path(
        "reviews/<uuid:pk>/complete/",
        CodeReviewCompleteView.as_view(),
        name="review-complete",
    ),
    path(
        "reviews/<uuid:pk>/fail/",
        CodeReviewFailView.as_view(),
        name="review-fail",
    ),
    path(
        "reviews/<uuid:pk>/",
        CodeReviewDetailView.as_view(),
        name="review-detail",
    ),
]
