import stripe
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.config import settings
from app.models.subscription import Subscription
from app.models.user import User

stripe.api_key = settings.STRIPE_SECRET_KEY


async def get_or_create_customer(user: User, db: AsyncSession) -> str:
    """Get existing Stripe customer ID or create a new one."""
    if user.subscription and user.subscription.stripe_customer_id:
        return user.subscription.stripe_customer_id

    customer = stripe.Customer.create(
        email=user.email,
        name=user.full_name or "",
        metadata={"user_id": str(user.id)},
    )

    if not user.subscription:
        subscription = Subscription(
            user_id=user.id,
            stripe_customer_id=customer.id,
            plan="free",
            status="active",
        )
        db.add(subscription)
    else:
        user.subscription.stripe_customer_id = customer.id

    await db.commit()
    return customer.id


async def create_checkout_session(
    user: User, price_id: str, db: AsyncSession
) -> str:
    """Create a Stripe Checkout session and return the URL."""
    customer_id = await get_or_create_customer(user, db)

    session = stripe.checkout.Session.create(
        customer=customer_id,
        payment_method_types=["card"],
        line_items=[{"price": price_id, "quantity": 1}],
        mode="subscription",
        success_url="http://localhost:3000/dashboard?upgraded=true",
        cancel_url="http://localhost:3000/billing",
        metadata={"user_id": str(user.id)},
    )
    return session.url


async def create_portal_session(user: User, db: AsyncSession) -> str:
    """Create a Stripe Customer Portal session."""
    customer_id = await get_or_create_customer(user, db)

    session = stripe.billing_portal.Session.create(
        customer=customer_id,
        return_url="http://localhost:3000/billing",
    )
    return session.url


async def handle_webhook_event(event: dict, db: AsyncSession):
    """Process Stripe webhook events to update subscription status."""
    event_type = event.get("type")
    data = event.get("data", {}).get("object", {})

    if event_type == "checkout.session.completed":
        customer_id = data.get("customer")
        subscription_id = data.get("subscription")

        result = await db.execute(
            select(Subscription).where(
                Subscription.stripe_customer_id == customer_id
            )
        )
        sub = result.scalar_one_or_none()
        if sub:
            sub.stripe_subscription_id = subscription_id
            sub.plan = "pro"
            sub.status = "active"
            await db.commit()

    elif event_type == "customer.subscription.updated":
        subscription_id = data.get("id")
        status = data.get("status")

        result = await db.execute(
            select(Subscription).where(
                Subscription.stripe_subscription_id == subscription_id
            )
        )
        sub = result.scalar_one_or_none()
        if sub:
            sub.status = status
            if status == "active":
                sub.plan = "pro"
            if data.get("current_period_end"):
                from datetime import datetime

                sub.current_period_end = datetime.fromtimestamp(
                    data["current_period_end"]
                )
            await db.commit()

    elif event_type == "customer.subscription.deleted":
        subscription_id = data.get("id")

        result = await db.execute(
            select(Subscription).where(
                Subscription.stripe_subscription_id == subscription_id
            )
        )
        sub = result.scalar_one_or_none()
        if sub:
            sub.plan = "free"
            sub.status = "canceled"
            sub.stripe_subscription_id = None
            await db.commit()
