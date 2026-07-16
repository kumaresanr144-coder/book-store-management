from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.api.deps import get_current_user, require_auth
from app.schemas.book import BookResponse
from app.services import book_service

router = APIRouter(prefix="/books", tags=["books"])

@router.get("")
async def list_books(
    search: str | None = Query(None),
    category: str | None = Query(None),
    author: str | None = Query(None),
    min_price: float | None = Query(None),
    max_price: float | None = Query(None),
    sort_by: str = Query("title"),
    order: str = Query("asc"),
    page: int = Query(1, ge=1),
    limit: int = Query(12, ge=1, le=50),
    db: AsyncSession = Depends(get_db),
):
    return await book_service.get_books(db, search, category, author, min_price, max_price, sort_by, order, page, limit)

@router.get("/categories")
async def get_categories(db: AsyncSession = Depends(get_db)):
    return await book_service.get_categories(db)

@router.get("/{book_id}")
async def get_book(book_id: int, db: AsyncSession = Depends(get_db)):
    book = await book_service.get_book(db, book_id)
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")
    return BookResponse.model_validate(book)

@router.get("/{book_id}/reviews")
async def get_reviews(book_id: int, db: AsyncSession = Depends(get_db)):
    return await book_service.get_book_reviews(db, book_id)

@router.post("/{book_id}/reviews")
async def add_review(book_id: int, data: dict, current_user=Depends(require_auth), db: AsyncSession = Depends(get_db)):
    return await book_service.add_review(db, current_user.id, book_id, data.get("rating", 5), data.get("comment", ""))
