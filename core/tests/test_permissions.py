
from types import SimpleNamespace
from unittest.mock import Mock

from django.test import SimpleTestCase

from core.permissions.custom_permissions import IsOwner


class IsOwnerPermissionTests(SimpleTestCase):
    def setUp(self):
        self.permission = IsOwner()
        self.view = Mock()

    def test_owner_can_access_object(self):
        user = SimpleNamespace(id=1, is_authenticated=True)
        obj = SimpleNamespace(owner_id=1)
        request = SimpleNamespace(user=user)

        self.assertTrue(
            self.permission.has_object_permission(
                request, self.view, obj
            )
        )

    def test_other_user_cannot_access_object(self):
        user = SimpleNamespace(id=1, is_authenticated=True)
        obj = SimpleNamespace(owner_id=2)
        request = SimpleNamespace(user=user)

        self.assertFalse(
            self.permission.has_object_permission(
                request, self.view, obj
            )
        )

    def test_anonymous_user_cannot_access_object(self):
        user = SimpleNamespace(
            id=None, is_authenticated=False
        )
        obj = SimpleNamespace(owner_id=1)
        request = SimpleNamespace(user=user)

        self.assertFalse(
            self.permission.has_object_permission(
                request, self.view, obj
            )
        )
