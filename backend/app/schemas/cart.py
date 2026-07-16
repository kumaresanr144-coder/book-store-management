from datetime import datetime
from pydantic import BaseModel

class CartItemResponse(BaseModel):
    id: int
    user_id: int
    book_id: int
    quantity: int
    added_at: datetime
    book: "BookResponse"

    class Config:
        from_attributes = True

class CartResponse(BaseModel):
    items: list[CartItemResponse]
    total: float

class AddToCartRequest(BaseModel):
    book_id: int
    quantity: int = 1

class UpdateCartItemRequest(BaseModel):
    quantity: int

from app.schemas.book import BookResponse
CartItemResponse.model_rebuild()
