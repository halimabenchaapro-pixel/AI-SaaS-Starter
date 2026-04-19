from pydantic import BaseModel
from typing import Optional, Literal


class AIRequest(BaseModel):
    text: str
    action: Literal[
        "summarize", "rewrite", "expand",
        "grammar", "translate", "change_tone",
        "generate", "key_points", "headline",
    ]
    tone: Optional[Literal["professional", "casual", "concise"]] = None
    target_language: Optional[str] = None
