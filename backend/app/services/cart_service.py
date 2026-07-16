from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from fastapi import HTTPException
from app.models.cart import CartItem
from app.models.book import Book
from app.schemas.cart import CartResponse, CartItemResponse, AddToCartRequest
from app.schemas.book import BookResponse

async def get_cart(db: AsyncSession, user_id: int) -> CartResponse:
    query = select(CartItem).where(CartItem.user_id == user_id)
    result = await db.execute(query)
    items = result.scalars().all()

    total = 0.0
    cart_items = []
    for item in items:
        book_result = await db.execute(select(Book).where(Book.id == item.book_id))
        book = book_result.scalar_one()
        total += book.price * item.quantity
        cart_items.append(
            CartItemResponse(
                id=item.id,
                user_id=item.user_id,
                book_id=item.book_id,
                quantity=item.quantity,
                added_at=item.added_at,
                book=BookResponse.model_validate(book),
            )
        )

    return CartResponse(items=cart_items, total=total)

async def add_to_cart(db: AsyncSession, user_id: int, data: AddToCartRequest) -> CartResponse:
    # Check stock
    book_result = await db.execute(select(Book).where(Book.id == data.book_id, Book.is_active == True))
    book = book_result.scalar_one_or_none()
    if not book:
        raise HTTPException(status_code=404, detail="Book not found")
    if book.stock_quantity < data.quantity:
        raise HTTPException(status_code=400, detail="Not enough stock")

    # Check if already in cart
    existing = await db.execute(
        select(CartItem).where(CartItem.user_id == user_id, CartItem.book_id == data.book_id)
    )
    item = existing.scalar_one_or_none()
    if item:
        item.quantity += data.quantity
    else:
        item = CartItem(user_id=user_id, book_id=data.book_id, quantity=data.quantity)
        db.add(item)

    await db.commit()
    await db.refresh(item)
    return await get_cart(db, user_id)

async def update_cart_item(db: AsyncSession, user_id: int, item_id: int, quantity: int) -> CartResponse:
    result = await db.execute(select(CartItem).where(CartItem.id == item_id, CartItem.user_id == user_id))
    item = result.scalar_one_or_none()
    if not item:
        raise HTTPException(status_code=404, detail="Cart item not found")

    # Check stock
    book_result = await db.execute(select(Book).where(Book.id == item.book_id))
    book = book_result.scalar_one()
    if quantity > book.stock_quantity:
        raise HTTPException(status_code=400, detail="Not enough stock")

    if quantity <= 0:
        await db.delete(item)
    else:
        item.quantity = quantity

    await db.commit()
    return await get_cart(db, user_id)

async def remove_cart_item(db: AsyncSession, user_id: int, item_id: int) -> CartResponse:
    result = await db.execute(select(CartItem).where(CartItem.id == item_id, CartItem.user_id == user_id))
    item = result.scalar_one_or_none()
    if not item:
        raise HTTPException(status_code=404, detail="Cart item not found")
    await db.delete(item)
    await db.commit()
    return await get_cart(db, user_id)

async def clear_cart(db: AsyncSession, user_id: int):
    result = await db.execute(select(CartItem).where(CartItem.user_id == user_id))
    items = result.scalars().all()
    for item in items:
        await db.delete(item)
    await db.commit()
