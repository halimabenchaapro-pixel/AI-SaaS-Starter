from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from uuid import UUID


class CheckoutRequest(BaseModel):
    price_id: str


class CheckoutResponse(BaseModel):
    checkout_url: str


class PortalResponse(BaseModel):
    portal_url: str


class SubscriptionResponse(BaseModel):
    id: UUID
    plan: str
    status: str
    stripe_customer_id: Optional[str]
    stripe_subscription_id: Optional[str]
    current_period_end: Optional[datetime]

    model_config = {"from_attributes": True}


class UsageResponse(BaseModel):
    today_count: int
    limit: int
    plan: str
    logs: list = []
