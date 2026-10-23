
from rest_framework.permissions import BasePermission


class IsOwner(BasePermission):
    """
    Allows access only to the owner of an object.
    """

    message = "You do not have permission to access this resource."

    def has_object_permission(self, request, view, obj):
        if not request.user or not request.user.is_authenticated:
            return False

        return getattr(obj, "user_id", None) == request.user.id
