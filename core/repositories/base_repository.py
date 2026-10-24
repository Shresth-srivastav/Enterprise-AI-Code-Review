
from typing import Generic, TypeVar

from core.models.base_model import BaseModel


ModelType = TypeVar("ModelType", bound=BaseModel)


class BaseRepository(Generic[ModelType]):
    """
    Base repository providing common database operations
    for models inheriting from BaseModel.
    """

    def __init__(self, model: type[ModelType]) -> None:
        self.model = model

    def get_by_id(self, object_id) -> ModelType | None:
        return self.model.objects.filter(
            id=object_id,
            is_deleted=False,
        ).first()

    def get_all(self):
        return self.model.objects.filter(is_deleted=False)

    def create(self, **validated_data) -> ModelType:
        return self.model.objects.create(**validated_data)

    def update(
        self,
        instance: ModelType,
        **validated_data,
    ) -> ModelType:
        protected_fields = {
            "id",
            "created_at",
            "updated_at",
            "is_deleted",
        }

        model_fields = {
            field.name
            for field in self.model._meta.concrete_fields
        }

        for field, value in validated_data.items():
            if field in protected_fields:
                raise ValueError(
                    f"Updating '{field}' is not allowed."
                )

            if field not in model_fields:
                raise ValueError(
                    f"Unknown model field: '{field}'."
                )

            setattr(instance, field, value)

        if validated_data:
            instance.save(
                update_fields=[
                    *validated_data.keys(),
                    "updated_at",
                ]
            )

        return instance

    def soft_delete(self, instance: ModelType) -> ModelType:
        instance.is_deleted = True
        instance.save(
            update_fields=["is_deleted", "updated_at"]
        )
        return instance
