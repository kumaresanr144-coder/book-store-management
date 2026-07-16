from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from fastapi import HTTPException
from app.models.order import Order, OrderItem
from app.models.cart import CartItem
from app.models.book import Book
from app.models.user import User
from app.schemas.order import CreateOrderRequest, OrderResponse, OrderItemResponse

async def create_order(db: AsyncSession, user_id: int, data: CreateOrderRequest) -> OrderResponse:
    # Get cart items
    cart_result = await db.execute(select(CartItem).where(CartItem.user_id == user_id))
    cart_items = cart_result.scalars().all()
    if not cart_items:
        raise HTTPException(status_code=400, detail="Cart is empty")

    total = 0.0
    order_items_data = []

    for ci in cart_items:
        book_result = await db.execute(select(Book).where(Book.id == ci.book_id))
        book = book_result.scalar_one()
        if not book.is_active or book.stock_quantity < ci.quantity:
            raise HTTPException(status_code=400, detail=f"Insufficient stock for '{book.title}'")

        subtotal = book.price * ci.quantity
        total += subtotal
        order_items_data.append({"book": book, "quantity": ci.quantity, "unit_price": book.price, "subtotal": subtotal})

    # Create order
    order = Order(
        user_id=user_id,
        total_amount=total,
        shipping_address=data.shipping_address,
        shipping_city=data.shipping_city,
        shipping_state=data.shipping_state,
        shipping_zip=data.shipping_zip,
        shipping_country=data.shipping_country,
    )
    db.add(order)
    await db.flush()

    # Create order items and update stock
    order_items_resp = []
    for oid in order_items_data:
        oi = OrderItem(
            order_id=order.id,
            book_id=oid["book"].id,
            quantity=oid["quantity"],
            unit_price=oid["unit_price"],
            subtotal=oid["subtotal"],
        )
        db.add(oi)
        # Decrease stock
        oid["book"].stock_quantity -= oid["quantity"]
        order_items_resp.append(
            OrderItemResponse(
                id=0,  # temporary
                book_id=oid["book"].id,
                book_title=oid["book"].title,
                quantity=oid["quantity"],
                unit_price=oid["unit_price"],
                subtotal=oid["subtotal"],
            )
        )

    # Clear cart
    for ci in cart_items:
        await db.delete(ci)

    await db.commit()
    await db.refresh(order)

    # Re-fetch order items for proper IDs
    items_result = await db.execute(select(OrderItem).where(OrderItem.order_id == order.id))
    db_items = items_result.scalars().all()
    final_items = []
    for oi in db_items:
        book_result = await db.execute(select(Book).where(Book.id == oi.book_id))
        book = book_result.scalar_one()
        final_items.append(
            OrderItemResponse(
                id=oi.id,
                book_id=oi.book_id,
                book_title=book.title,
                quantity=oi.quantity,
                unit_price=oi.unit_price,
                subtotal=oi.subtotal,
            )
        )

    return OrderResponse(
        id=order.id,
        user_id=order.user_id,
        status=order.status,
        total_amount=order.total_amount,
        shipping_address=order.shipping_address,
        shipping_city=order.shipping_city,
        shipping_state=order.shipping_state,
        shipping_zip=order.shipping_zip,
        shipping_country=order.shipping_country,
        payment_status=order.payment_status,
        items=final_items,
        created_at=order.created_at,
        updated_at=order.updated_at,
    )

async def get_user_orders(db: AsyncSession, user_id: int) -> list[OrderResponse]:
    query = select(Order).where(Order.user_id == user_id).order_by(Order.created_at.desc())
    result = await db.execute(query)
    orders = result.scalars().all()
    return [_build_order_response(o) for o in orders]

async def get_order(db: AsyncSession, order_id: int, user_id: int | None = None) -> OrderResponse | None:
    query = select(Order).where(Order.id == order_id)
    if user_id:
        query = query.where(Order.user_id == user_id)
    result = await db.execute(query)
    order = result.scalar_one_or_none()
    if not order:
        return None
    return _build_order_response(order)

async def cancel_order(db: AsyncSession, order_id: int, user_id: int) -> OrderResponse:
    result = await db.execute(select(Order).where(Order.id == order_id, Order.user_id == user_id))
    order = result.scalar_one_or_none()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    if order.status != "pending":
        raise HTTPException(status_code=400, detail="Only pending orders can be cancelled")

    # Restore stock
    items_result = await db.execute(select(OrderItem).where(OrderItem.order_id == order.id))
    for oi in items_result.scalars().all():
        book_result = await db.execute(select(Book).where(Book.id == oi.book_id))
        book = book_result.scalar_one_or_none()
        if book:
            book.stock_quantity += oi.quantity

    order.status = "cancelled"
    await db.commit()
    await db.refresh(order)
    return _build_order_response(order)

async def update_order_status_admin(db: AsyncSession, order_id: int, status: str) -> OrderResponse:
    valid = ["pending", "confirmed", "shipped", "delivered", "cancelled"]
    if status not in valid:
        raise HTTPException(status_code=400, detail=f"Invalid status. Must be one of {valid}")

    result = await db.execute(select(Order).where(Order.id == order_id))
    order = result.scalar_one_or_none()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    order.status = status
    await db.commit()
    await db.refresh(order)
    return _build_order_response(order)

def _build_order_response(order: Order) -> OrderResponse:
    items = []
    for oi in order.items:
        items.append(
            OrderItemResponse(
                id=oi.id,
                book_id=oi.book_id,
                book_title=oi.book.title if oi.book else "Unknown",
                quantity=oi.quantity,
                unit_price=oi.unit_price,
                subtotal=oi.subtotal,
            )
        )
    return OrderResponse(
        id=order.id,
        user_id=order.user_id,
        status=order.status,
        total_amount=order.total_amount,
        shipping_address=order.shipping_address,
        shipping_city=order.shipping_city,
        shipping_state=order.shipping_state,
        shipping_zip=order.shipping_zip,
        shipping_country=order.shipping_country,
        payment_status=order.payment_status,
        items=items,
        created_at=order.created_at,
        updated_at=order.updated_at,
    )
