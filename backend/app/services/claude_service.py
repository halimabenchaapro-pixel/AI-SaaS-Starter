import anthropic
from app.config import settings

_client = None


def get_client():
    global _client
    if _client is None:
        _client = anthropic.AsyncAnthropic(api_key=settings.ANTHROPIC_API_KEY)
    return _client

SYSTEM_PROMPTS = {
    "summarize": "You are a precise summarizer. Summarize the provided text clearly and concisely, capturing all key points. Return only the summary, no preamble.",
    "rewrite": "You are an expert editor. Rewrite the provided text to improve clarity, flow, and readability while preserving the original meaning. Return only the rewritten text.",
    "expand": "You are a skilled writer. Expand the provided text with more detail, examples, and depth while maintaining the original tone and intent. Return only the expanded text.",
}


async def generate_streaming(text: str, action: str, tone: str = None):
    system = SYSTEM_PROMPTS.get(action, SYSTEM_PROMPTS["summarize"])
    if tone:
        system += f" Use a {tone} tone."

    user_message = f"Text to {action}:\n\n{text}"

    async with get_client().messages.stream(
        model="claude-opus-4-5",
        max_tokens=1024,
        system=system,
        messages=[{"role": "user", "content": user_message}],
    ) as stream:
        async for text_chunk in stream.text_stream:
            yield text_chunk
