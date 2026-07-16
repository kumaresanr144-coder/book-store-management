from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.api.deps import require_auth
from app.schemas.order import CreateOrderRequest, OrderResponse
from app.services import order_service

router = APIRouter(prefix="/orders", tags=["orders"])

@router.post("", response_model=OrderResponse)
async def place_order(data: CreateOrderRequest, current_user=Depends(require_auth), db: AsyncSession = Depends(get_db)):
    return await order_service.create_order(db, current_user.id, data)

@router.get("", response_model=list[OrderResponse])
async def get_orders(current_user=Depends(require_auth), db: AsyncSession = Depends(get_db)):
    return await order_service.get_user_orders(db, current_user.id)

@router.get("/{order_id}", response_model=OrderResponse)
async def get_order(order_id: int, current_user=Depends(require_auth), db: AsyncSession = Depends(get_db)):
    order = await order_service.get_order(db, order_id, current_user.id)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return order

@router.put("/{order_id}/cancel", response_model=OrderResponse)
async def cancel_order(order_id: int, current_user=Depends(require_auth), db: AsyncSession = Depends(get_db)):
    return await order_service.cancel_order(db, order_id, current_user.id)
