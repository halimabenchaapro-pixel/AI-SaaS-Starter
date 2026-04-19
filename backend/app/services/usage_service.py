from datetime import date
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.usage_log import UsageLog
from app.config import settings


async def check_usage_limit(user_id: str, plan: str, db: AsyncSession) -> bool:
    """Returns True if user can make a request, False if limit exceeded."""
    if plan == "pro":
        return True  # unlimited

    today_start = date.today()
    result = await db.execute(
        select(func.count(UsageLog.id))
        .where(UsageLog.user_id == user_id)
        .where(func.date(UsageLog.created_at) == today_start)
    )
    count = result.scalar()

    if plan == "starter":
        return count < settings.STARTER_TIER_DAILY_LIMIT

    return count < settings.FREE_TIER_DAILY_LIMIT


async def log_usage(
    user_id: str, action: str, tokens_used: int, db: AsyncSession
):
    log = UsageLog(user_id=user_id, action=action, tokens_used=tokens_used)
    db.add(log)
    await db.commit()


async def get_usage_stats(user_id: str, db: AsyncSession) -> dict:
    today_start = date.today()

    # Today's count
    result = await db.execute(
        select(func.count(UsageLog.id))
        .where(UsageLog.user_id == user_id)
        .where(func.date(UsageLog.created_at) == today_start)
    )
    today_count = result.scalar()

    # Recent logs
    result = await db.execute(
        select(UsageLog)
        .where(UsageLog.user_id == user_id)
        .order_by(UsageLog.created_at.desc())
        .limit(50)
    )
    logs = result.scalars().all()

    return {
        "today_count": today_count,
        "logs": [
            {
                "id": str(log.id),
                "action": log.action,
                "tokens_used": log.tokens_used,
                "created_at": log.created_at.isoformat(),
            }
            for log in logs
        ],
    }
