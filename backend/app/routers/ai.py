import json
import asyncio
import logging
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession
from app.deps import get_current_user, get_db
from app.config import settings
from app.models.user import User
from app.schemas.ai import AIRequest
from app.services.claude_service import generate_streaming
from app.services.usage_service import check_usage_limit, log_usage

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/ai", tags=["ai"])

DEMO_RESPONSES = {
    "summarize": "This text advocates for strengthening the bond between youth and their Islamic heritage by emphasizing core Islamic values of tolerance and equality. The key approach involves using creativity and artistic expression to showcase the beauty of Islamic arts, making these principles more accessible and engaging for younger generations.",
    "rewrite": "Fostering a deeper connection between young people and their Islamic roots is essential. By highlighting Islam's core principles — tolerance, equality, and compassion — through creative expression and the celebration of Islamic arts, we can inspire the next generation to embrace and carry forward these timeless values. The beauty inherent in Islamic artistic traditions serves as a powerful bridge between heritage and modern youth culture.",
    "expand": "Building a meaningful connection between today's youth and their Islamic heritage is one of the most important cultural endeavors of our time. At the heart of this effort lies the promotion of Islamic values that have shaped civilizations for centuries — tolerance, equality, mutual respect, and compassion for all people.\n\nIslam has always championed these universal principles. The Quran emphasizes that diversity among people is a sign of God's creative power, and that no individual or group is superior to another except through righteousness and good deeds. These teachings provide a solid foundation for young Muslims navigating the complexities of the modern world.\n\nCreativity and artistic expression serve as powerful vehicles for transmitting these values. Islamic art — from the intricate geometric patterns of mosque architecture to the flowing beauty of Arabic calligraphy, from the rich tradition of poetry to contemporary Islamic music and digital art — offers young people a tangible, emotionally resonant way to connect with their faith and heritage.\n\nBy celebrating the beauty of Islamic arts in schools, community centers, and online platforms, we create spaces where youth can explore their identity with pride. Workshops in Islamic calligraphy, exhibitions of Islamic geometric design, and creative writing inspired by Islamic philosophy can all help bridge the gap between ancient wisdom and modern expression.",
}


async def demo_streaming(action: str):
    """Simulate AI streaming for demo/screenshot purposes."""
    text = DEMO_RESPONSES.get(action, DEMO_RESPONSES["summarize"])
    words = text.split(" ")
    chunk = ""
    for i, word in enumerate(words):
        chunk = word + " " if i < len(words) - 1 else word
        yield chunk
        await asyncio.sleep(0.03)


@router.post("/generate")
async def generate(
    request: AIRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    # 1. Check usage limit
    plan = current_user.subscription.plan if current_user.subscription else "free"
    can_proceed = await check_usage_limit(str(current_user.id), plan, db)
    if not can_proceed:
        raise HTTPException(
            status_code=429,
            detail="Daily limit reached. Upgrade to Pro for unlimited access.",
        )

    # Determine if we should use demo mode or real AI
    use_demo = not settings.ANTHROPIC_API_KEY or settings.ANTHROPIC_API_KEY == "placeholder"

    # 2. Stream the response
    total_tokens = 0

    async def stream_with_logging():
        nonlocal total_tokens
        try:
            source = demo_streaming(request.action) if use_demo else generate_streaming(
                request.text, request.action, request.tone
            )
            async for chunk in source:
                total_tokens += len(chunk.split())
                yield f"data: {json.dumps({'chunk': chunk})}\n\n"

            # 3. Log usage after stream completes
            await log_usage(str(current_user.id), request.action, total_tokens, db)
            yield f"data: {json.dumps({'done': True, 'tokens': total_tokens})}\n\n"
        except Exception as e:
            logger.error(f"AI generation error: {e}")
            yield f"data: {json.dumps({'error': str(e)})}\n\n"

    return StreamingResponse(
        stream_with_logging(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )
