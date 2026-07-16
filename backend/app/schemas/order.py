from datetime import datetime
from pydantic import BaseModel

class OrderItemResponse(BaseModel):
    id: int
    book_id: int
    book_title: str
    quantity: int
    unit_price: float
    subtotal: float

    class Config:
        from_attributes = True

class OrderResponse(BaseModel):
    id: int
    user_id: int
    status: str
    total_amount: float
    shipping_address: str
    shipping_city: str
    shipping_state: str
    shipping_zip: str
    shipping_country: str
    payment_status: str
    items: list[OrderItemResponse]
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class CreateOrderRequest(BaseModel):
    shipping_address: str
    shipping_city: str
    shipping_state: str
    shipping_zip: str
    shipping_country: str

class UpdateOrderStatusRequest(BaseModel):
    status: str
