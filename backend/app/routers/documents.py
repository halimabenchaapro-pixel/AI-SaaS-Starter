from uuid import UUID
from typing import Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from app.deps import get_current_user, get_db
from app.models.user import User
from app.schemas.documents import (
    DocumentCreate,
    DocumentUpdate,
    DocumentResponse,
    DocumentListResponse,
)
from app.services.documents_service import (
    save_document,
    list_documents,
    get_document,
    update_document,
    delete_document,
)

router = APIRouter(prefix="/documents", tags=["documents"])


@router.post("", response_model=DocumentResponse)
async def create_document(
    body: DocumentCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    doc = await save_document(
        user_id=current_user.id,
        title=body.title,
        input_text=body.input_text,
        output_text=body.output_text,
        action=body.action,
        tone=body.tone,
        db=db,
    )
    return DocumentResponse.model_validate(doc)


@router.get("", response_model=DocumentListResponse)
async def get_documents(
    search: Optional[str] = Query(None),
    offset: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    documents, total = await list_documents(
        user_id=current_user.id,
        db=db,
        search=search,
        offset=offset,
        limit=limit,
    )
    return DocumentListResponse(
        documents=[DocumentResponse.model_validate(d) for d in documents],
        total=total,
    )


@router.get("/{document_id}", response_model=DocumentResponse)
async def get_single_document(
    document_id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    doc = await get_document(current_user.id, document_id, db)
    return DocumentResponse.model_validate(doc)


@router.put("/{document_id}", response_model=DocumentResponse)
async def update_single_document(
    document_id: UUID,
    body: DocumentUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    doc = await update_document(
        user_id=current_user.id,
        document_id=document_id,
        title=body.title,
        input_text=body.input_text,
        output_text=body.output_text,
        db=db,
    )
    return DocumentResponse.model_validate(doc)


@router.delete("/{document_id}")
async def delete_single_document(
    document_id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    await delete_document(current_user.id, document_id, db)
    return {"message": "Document deleted successfully"}
