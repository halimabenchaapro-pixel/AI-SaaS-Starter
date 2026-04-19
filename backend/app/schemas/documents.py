from pydantic import BaseModel
from datetime import datetime
from uuid import UUID
from typing import Optional, List, Literal


class DocumentCreate(BaseModel):
    title: str
    input_text: str
    output_text: str
    action: Literal[
        "summarize", "rewrite", "expand",
        "grammar", "translate", "change_tone",
        "generate", "key_points", "headline",
    ]
    tone: Optional[Literal["professional", "casual", "concise"]] = None


class DocumentUpdate(BaseModel):
    title: Optional[str] = None
    input_text: Optional[str] = None
    output_text: Optional[str] = None


class DocumentResponse(BaseModel):
    id: UUID
    title: str
    input_text: str
    output_text: str
    action: str
    tone: Optional[str]
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class DocumentListResponse(BaseModel):
    documents: List[DocumentResponse]
    total: int
