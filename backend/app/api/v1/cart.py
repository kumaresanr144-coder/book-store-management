from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.api.deps import require_auth
from app.schemas.cart import AddToCartRequest, UpdateCartItemRequest, CartResponse
from app.services import cart_service

router = APIRouter(prefix="/cart", tags=["cart"])

@router.get("", response_model=CartResponse)
async def get_cart(current_user=Depends(require_auth), db: AsyncSession = Depends(get_db)):
    return await cart_service.get_cart(db, current_user.id)

@router.post("/items", response_model=CartResponse)
async def add_item(data: AddToCartRequest, current_user=Depends(require_auth), db: AsyncSession = Depends(get_db)):
    return await cart_service.add_to_cart(db, current_user.id, data)

@router.put("/items/{item_id}", response_model=CartResponse)
async def update_item(item_id: int, data: UpdateCartItemRequest, current_user=Depends(require_auth), db: AsyncSession = Depends(get_db)):
    return await cart_service.update_cart_item(db, current_user.id, item_id, data.quantity)

@router.delete("/items/{item_id}", response_model=CartResponse)
async def remove_item(item_id: int, current_user=Depends(require_auth), db: AsyncSession = Depends(get_db)):
    return await cart_service.remove_cart_item(db, current_user.id, item_id)

@router.delete("")
async def clear_cart(current_user=Depends(require_auth), db: AsyncSession = Depends(get_db)):
    await cart_service.clear_cart(db, current_user.id)
    return {"detail": "Cart cleared"}
