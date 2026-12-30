from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field
from pydantic.alias_generators import to_camel

from app.modules.orders.models import ALLOWED_ORDER_STATUS_TRANSITIONS, OrderStatus


class OrderValidatorModel(BaseModel):
    model_config = ConfigDict(
        alias_generator=to_camel,
        populate_by_name=True,
        extra="forbid",
    )


class TransitionOrderStatusRequest(OrderValidatorModel):
    status: OrderStatus
    changed_at: datetime | None = Field(default=None, alias="changedAt")

    def validate_transition(self, current_status: OrderStatus) -> None:
        if self.status not in ALLOWED_ORDER_STATUS_TRANSITIONS[current_status]:
            raise ValueError(
                f"invalid order status transition: {current_status.value} -> {self.status.value}"
            )
