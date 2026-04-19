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
    "grammar": "You are a grammar and spelling expert. Fix all grammar, spelling, and punctuation errors in the provided text. Return the corrected text only, preserving the original meaning and style.",
    "translate": "You are an expert translator. Translate the provided text accurately while preserving tone and meaning. Return only the translation, no preamble.",
    "change_tone": "You are a skilled writer. Rewrite the provided text in the requested tone while preserving the original meaning. Return only the rewritten text.",
    "generate": "You are a skilled writer. Write original content based on the provided topic or prompt. Be creative, engaging, and thorough. Return only the generated text.",
    "key_points": "You are an expert analyst. Extract the key points from the provided text and present them as a clear, concise bulleted list. Return only the bullet points.",
    "headline": "You are a headline writing expert. Generate 5 compelling, varied headlines for the provided text. Number each headline. Return only the headlines.",
}


async def generate_streaming(
    text: str, action: str, tone: str = None, target_language: str = None
):
    system = SYSTEM_PROMPTS.get(action, SYSTEM_PROMPTS["summarize"])
    if tone:
        system += f" Use a {tone} tone."
    if action == "translate" and target_language:
        system += f" Translate to {target_language}."
    elif action == "translate":
        system += " Translate to English."

    user_message = f"Text to {action}:\n\n{text}"

    async with get_client().messages.stream(
        model="claude-opus-4-5",
        max_tokens=1024,
        system=system,
        messages=[{"role": "user", "content": user_message}],
    ) as stream:
        async for text_chunk in stream.text_stream:
            yield text_chunk
