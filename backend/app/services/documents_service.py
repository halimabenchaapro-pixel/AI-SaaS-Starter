import uuid
from typing import Optional
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import HTTPException
from app.models.saved_document import SavedDocument


async def save_document(
    user_id: uuid.UUID,
    title: str,
    input_text: str,
    output_text: str,
    action: str,
    tone: Optional[str],
    db: AsyncSession,
) -> SavedDocument:
    doc = SavedDocument(
        user_id=user_id,
        title=title,
        input_text=input_text,
        output_text=output_text,
        action=action,
        tone=tone,
    )
    db.add(doc)
    await db.commit()
    await db.refresh(doc)
    return doc


async def list_documents(
    user_id: uuid.UUID,
    db: AsyncSession,
    search: Optional[str] = None,
    offset: int = 0,
    limit: int = 20,
) -> tuple[list[SavedDocument], int]:
    query = select(SavedDocument).where(SavedDocument.user_id == user_id)
    count_query = select(func.count(SavedDocument.id)).where(
        SavedDocument.user_id == user_id
    )

    if search:
        query = query.where(SavedDocument.title.ilike(f"%{search}%"))
        count_query = count_query.where(
            SavedDocument.title.ilike(f"%{search}%")
        )

    # Get total count
    total_result = await db.execute(count_query)
    total = total_result.scalar()

    # Get paginated results
    query = query.order_by(SavedDocument.created_at.desc())
    query = query.offset(offset).limit(limit)
    result = await db.execute(query)
    documents = result.scalars().all()

    return documents, total


async def get_document(
    user_id: uuid.UUID, document_id: uuid.UUID, db: AsyncSession
) -> SavedDocument:
    result = await db.execute(
        select(SavedDocument).where(
            SavedDocument.id == document_id,
            SavedDocument.user_id == user_id,
        )
    )
    doc = result.scalar_one_or_none()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    return doc


async def update_document(
    user_id: uuid.UUID,
    document_id: uuid.UUID,
    title: Optional[str],
    input_text: Optional[str],
    output_text: Optional[str],
    db: AsyncSession,
) -> SavedDocument:
    doc = await get_document(user_id, document_id, db)

    if title is not None:
        doc.title = title
    if input_text is not None:
        doc.input_text = input_text
    if output_text is not None:
        doc.output_text = output_text

    await db.commit()
    await db.refresh(doc)
    return doc


async def delete_document(
    user_id: uuid.UUID, document_id: uuid.UUID, db: AsyncSession
) -> None:
    doc = await get_document(user_id, document_id, db)
    await db.delete(doc)
    await db.commit()
