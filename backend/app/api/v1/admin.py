from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from app.core.database import get_db
from app.api.deps import require_admin
from app.models.book import Book
from app.models.order import Order, OrderItem
from app.models.user import User
from app.schemas.book import BookCreate, BookUpdate, BookResponse
from app.schemas.order import OrderResponse, UpdateOrderStatusRequest
from app.schemas.user import UserUpdateRequest
from app.schemas.auth import UserResponse
from app.services import book_service as bs
from app.services import order_service as osvc
from app.services.order_service import _build_order_response
import math

router = APIRouter(prefix="/admin", tags=["admin"], dependencies=[Depends(require_admin)])

@router.get("/dashboard")
async def get_dashboard(db: AsyncSession = Depends(get_db)):
    total_books = (await db.execute(select(func.count()).select_from(Book).where(Book.is_active == True))).scalar() or 0
    total_orders = (await db.execute(select(func.count()).select_from(Order))).scalar() or 0
    total_revenue = (await db.execute(select(func.coalesce(func.sum(Order.total_amount), 0)).where(Order.status != "cancelled"))).scalar() or 0
    total_customers = (await db.execute(select(func.count()).select_from(User).where(User.role == "customer"))).scalar() or 0

    recent_result = await db.execute(select(Order).order_by(Order.created_at.desc()).limit(5))
    recent_orders = [_build_order_response(o) for o in recent_result.scalars().all()]

    low_stock_result = await db.execute(select(Book).where(Book.stock_quantity < 5, Book.is_active == True))
    low_stock = [BookResponse.model_validate(b) for b in low_stock_result.scalars().all()]

    return {
        "total_books": total_books,
        "total_orders": total_orders,
        "total_revenue": float(total_revenue),
        "total_customers": total_customers,
        "recent_orders": recent_orders,
        "low_stock_books": low_stock,
    }

# Books CRUD
@router.post("/books", response_model=BookResponse)
async def create_book(data: BookCreate, db: AsyncSession = Depends(get_db)):
    book = await bs.create_book(db, data)
    return BookResponse.model_validate(book)

@router.get("/books")
async def get_books(page: int = Query(1, ge=1), limit: int = Query(20, ge=1), db: AsyncSession = Depends(get_db)):
    return await bs.get_books(db, page=page, limit=limit)

@router.put("/books/{book_id}", response_model=BookResponse)
async def update_book(book_id: int, data: BookUpdate, db: AsyncSession = Depends(get_db)):
    book = await bs.update_book(db, book_id, data)
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")
    return BookResponse.model_validate(book)

@router.delete("/books/{book_id}")
async def delete_book(book_id: int, db: AsyncSession = Depends(get_db)):
    success = await bs.delete_book(db, book_id)
    if not success:
        raise HTTPException(status_code=404, detail="Book not found")
    return {"detail": "Book deleted"}

# Orders Management
@router.get("/orders")
async def get_orders(
    status: str | None = Query(None),
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1),
    db: AsyncSession = Depends(get_db),
):
    query = select(Order)
    if status:
        query = query.where(Order.status == status)
    query = query.order_by(Order.created_at.desc())

    count_query = select(func.count()).select_from(query.subquery())
    total = (await db.execute(count_query)).scalar() or 0

    query = query.offset((page - 1) * limit).limit(limit)
    result = await db.execute(query)
    orders = result.scalars().all()

    return {
        "items": [_build_order_response(o) for o in orders],
        "total": total,
        "page": page,
        "pages": max(1, math.ceil(total / limit)),
    }

@router.put("/orders/{order_id}/status")
async def update_order_status(order_id: int, data: UpdateOrderStatusRequest, db: AsyncSession = Depends(get_db)):
    return await osvc.update_order_status_admin(db, order_id, data.status)

# Users Management
@router.get("/users")
async def get_users(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1),
    db: AsyncSession = Depends(get_db),
):
    query = select(User).order_by(User.created_at.desc())
    count_query = select(func.count()).select_from(User)
    total = (await db.execute(count_query)).scalar() or 0

    query = query.offset((page - 1) * limit).limit(limit)
    result = await db.execute(query)
    users = [UserResponse.model_validate(u) for u in result.scalars().all()]

    return {"items": users, "total": total, "page": page, "pages": max(1, math.ceil(total / limit))}

@router.put("/users/{user_id}", response_model=UserResponse)
async def update_user(user_id: int, data: UserUpdateRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(user, key, value)
    await db.commit()
    await db.refresh(user)
    return UserResponse.model_validate(user)
