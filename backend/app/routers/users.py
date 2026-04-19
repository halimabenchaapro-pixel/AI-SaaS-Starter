from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from passlib.context import CryptContext
from app.deps import get_current_user, get_db
from app.models.user import User
from app.schemas.user import (
    UserUpdate,
    UserWithSubscription,
    PasswordChange,
)
from app.schemas.billing import UsageResponse
from app.services.usage_service import get_usage_stats
from app.config import settings

router = APIRouter(prefix="/users", tags=["users"])

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


@router.get("/me", response_model=UserWithSubscription)
async def get_me(current_user: User = Depends(get_current_user)):
    return UserWithSubscription.model_validate(current_user)


@router.put("/me", response_model=UserWithSubscription)
async def update_me(
    body: UserUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    if body.full_name is not None:
        current_user.full_name = body.full_name
    await db.commit()
    await db.refresh(current_user)
    return UserWithSubscription.model_validate(current_user)


@router.post("/change-password")
async def change_password(
    body: PasswordChange,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    if not pwd_context.verify(body.current_password, current_user.hashed_password):
        raise HTTPException(status_code=400, detail="Current password is incorrect")

    current_user.hashed_password = pwd_context.hash(body.new_password)
    await db.commit()
    return {"message": "Password updated successfully"}


@router.get("/usage", response_model=UsageResponse)
async def get_usage(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    plan = current_user.subscription.plan if current_user.subscription else "free"
    stats = await get_usage_stats(str(current_user.id), db)

    if plan == "pro":
        limit = -1
    elif plan == "starter":
        limit = settings.STARTER_TIER_DAILY_LIMIT
    else:
        limit = settings.FREE_TIER_DAILY_LIMIT

    return UsageResponse(
        today_count=stats["today_count"],
        limit=limit,
        plan=plan,
        logs=stats["logs"],
    )


@router.delete("/me")
async def delete_account(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    await db.delete(current_user)
    await db.commit()
    return {"message": "Account deleted successfully"}
