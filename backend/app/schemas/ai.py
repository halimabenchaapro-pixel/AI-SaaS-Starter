from pydantic import BaseModel
from typing import Optional, Literal


class AIRequest(BaseModel):
    text: str
    action: Literal["summarize", "rewrite", "expand"]
    tone: Optional[Literal["professional", "casual", "concise"]] = None
