import math
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, or_, and_
from app.models.book import Book
from app.models.review import Review
from app.models.user import User
from app.schemas.book import BookCreate, BookUpdate, BookListResponse, BookResponse

async def get_books(
    db: AsyncSession,
    search: str | None = None,
    category: str | None = None,
    author: str | None = None,
    min_price: float | None = None,
    max_price: float | None = None,
    sort_by: str = "title",
    order: str = "asc",
    page: int = 1,
    limit: int = 12,
) -> BookListResponse:
    query = select(Book).where(Book.is_active == True)

    if search:
        search_term = f"%{search}%"
        query = query.where(
            or_(Book.title.ilike(search_term), Book.author.ilike(search_term), Book.isbn.ilike(search_term))
        )
    if category:
        query = query.where(Book.category == category)
    if author:
        query = query.where(Book.author.ilike(f"%{author}%"))
    if min_price is not None:
        query = query.where(Book.price >= min_price)
    if max_price is not None:
        query = query.where(Book.price <= max_price)

    # Sort
    sort_col = getattr(Book, sort_by, Book.title)
    query = query.order_by(sort_col.desc() if order == "desc" else sort_col.asc())

    # Count total
    count_query = select(func.count()).select_from(query.subquery())
    total = (await db.execute(count_query)).scalar() or 0

    # Paginate
    offset = (page - 1) * limit
    query = query.offset(offset).limit(limit)
    result = await db.execute(query)
    books = result.scalars().all()

    return BookListResponse(
        items=[BookResponse.model_validate(b) for b in books],
        total=total,
        page=page,
        limit=limit,
        pages=max(1, math.ceil(total / limit)),
    )

async def get_book(db: AsyncSession, book_id: int) -> Book:
    result = await db.execute(select(Book).where(Book.id == book_id))
    book = result.scalar_one_or_none()
    if not book:
        return None
    return book

async def get_book_reviews(db: AsyncSession, book_id: int):
    query = select(Review, User.first_name, User.last_name).join(User, Review.user_id == User.id).where(Review.book_id == book_id).order_by(Review.created_at.desc())
    result = await db.execute(query)
    rows = result.all()
    return [
        {
            "id": r.Review.id,
            "user_id": r.Review.user_id,
            "book_id": r.Review.book_id,
            "user_name": f"{r.first_name} {r.last_name}",
            "rating": r.Review.rating,
            "comment": r.Review.comment,
            "created_at": r.Review.created_at.isoformat(),
        }
        for r in rows
    ]

async def add_review(db: AsyncSession, user_id: int, book_id: int, rating: int, comment: str):
    review = Review(user_id=user_id, book_id=book_id, rating=rating, comment=comment)
    db.add(review)
    await db.commit()
    await db.refresh(review)
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one()
    return {
        "id": review.id,
        "user_id": review.user_id,
        "book_id": review.book_id,
        "user_name": f"{user.first_name} {user.last_name}",
        "rating": review.rating,
        "comment": review.comment,
        "created_at": review.created_at.isoformat(),
    }

async def get_categories(db: AsyncSession) -> list[str]:
    result = await db.execute(select(Book.category).where(Book.is_active == True).distinct())
    return sorted([r[0] for r in result.all()])

async def create_book(db: AsyncSession, data: BookCreate) -> Book:
    book = Book(**data.model_dump())
    db.add(book)
    await db.commit()
    await db.refresh(book)
    return book

async def update_book(db: AsyncSession, book_id: int, data: BookUpdate) -> Book:
    result = await db.execute(select(Book).where(Book.id == book_id))
    book = result.scalar_one_or_none()
    if not book:
        return None
    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(book, key, value)
    await db.commit()
    await db.refresh(book)
    return book

async def delete_book(db: AsyncSession, book_id: int) -> bool:
    result = await db.execute(select(Book).where(Book.id == book_id))
    book = result.scalar_one_or_none()
    if not book:
        return False
    book.is_active = False
    await db.commit()
    return True
