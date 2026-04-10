from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from app.deps import get_current_user, get_db
from app.models.user import User
from app.schemas.billing import (
    CheckoutRequest,
    CheckoutResponse,
    PortalResponse,
    SubscriptionResponse,
)
from app.services.stripe_service import (
    create_checkout_session,
    create_portal_session,
    handle_webhook_event,
)

router = APIRouter(prefix="/billing", tags=["billing"])


@router.post("/create-checkout", response_model=CheckoutResponse)
async def create_checkout(
    body: CheckoutRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    url = await create_checkout_session(current_user, body.price_id, db)
    return CheckoutResponse(checkout_url=url)


@router.post("/portal", response_model=PortalResponse)
async def customer_portal(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    url = await create_portal_session(current_user, db)
    return PortalResponse(portal_url=url)


@router.get("/subscription", response_model=SubscriptionResponse)
async def get_subscription(
    current_user: User = Depends(get_current_user),
):
    if not current_user.subscription:
        raise HTTPException(status_code=404, detail="No subscription found")
    return SubscriptionResponse.model_validate(current_user.subscription)


@router.post("/webhook")
async def stripe_webhook(
    event: dict,
    db: AsyncSession = Depends(get_db),
):
    await handle_webhook_event(event, db)
    return {"received": True}
