from unittest.mock import Mock, call
from types import SimpleNamespace

from django.test import SimpleTestCase

from core.repositories.base_repository import BaseRepository


class BaseRepositoryTests(SimpleTestCase):
    def setUp(self):
      self.model = Mock()

      self.model._meta.concrete_fields = [
        SimpleNamespace(name="id"),
        SimpleNamespace(name="created_at"),
        SimpleNamespace(name="updated_at"),
        SimpleNamespace(name="is_deleted"),
        SimpleNamespace(name="name"),
      ]

      self.repository = BaseRepository(self.model)

    def test_repository_stores_model_class(self):
        self.assertIs(self.repository.model, self.model)

    def test_get_by_id_returns_matching_record(self):
        expected_record = Mock()
        self.model.objects.filter.return_value.first.return_value = (
            expected_record
        )

        result = self.repository.get_by_id("test-id")

        self.model.objects.filter.assert_called_once_with(
            id="test-id",
            is_deleted=False,
        )
        self.assertIs(result, expected_record)

    def test_get_by_id_returns_none_when_record_is_missing(self):
        self.model.objects.filter.return_value.first.return_value = None

        result = self.repository.get_by_id("missing-id")

        self.assertIsNone(result)

    def test_get_all_excludes_deleted_records(self):
        expected_queryset = Mock()
        self.model.objects.filter.return_value = expected_queryset

        result = self.repository.get_all()

        self.model.objects.filter.assert_called_once_with(
            is_deleted=False,
        )
        self.assertIs(result, expected_queryset)

    def test_create_returns_new_record(self):
        expected_record = Mock()
        self.model.objects.create.return_value = expected_record

        result = self.repository.create(name="Created Record")

        self.model.objects.create.assert_called_once_with(
            name="Created Record",
        )
        self.assertIs(result, expected_record)

    def test_update_changes_allowed_field(self):
        record = Mock()
        record._meta.concrete_fields = [
            Mock(**{"name": "name"}),
        ]

        result = self.repository.update(
            record,
            name="Updated Name",
        )

        self.assertEqual(record.name, "Updated Name")
        record.save.assert_called_once_with(
            update_fields=["name", "updated_at"],
        )
        self.assertIs(result, record)

    def test_update_rejects_protected_field(self):
        record = Mock()

        with self.assertRaises(ValueError):
            self.repository.update(record, is_deleted=True)

        record.save.assert_not_called()

    def test_update_rejects_unknown_field(self):
        record = Mock()
        record._meta.concrete_fields = [
            Mock(**{"name": "name"}),
        ]

        with self.assertRaises(ValueError):
            self.repository.update(record, unknown_field="value")

        record.save.assert_not_called()

    def test_soft_delete_marks_record_deleted(self):
        record = Mock()

        result = self.repository.soft_delete(record)

        self.assertTrue(record.is_deleted)
        record.save.assert_called_once_with(
            update_fields=["is_deleted", "updated_at"],
        )
        self.assertIs(result, record)
