from datetime import date, datetime
from pydantic import BaseModel
from typing import Optional

class BookResponse(BaseModel):
    id: int
    title: str
    author: str
    isbn: str
    description: str
    price: float
    stock_quantity: int
    cover_image_url: str
    category: str
    publisher: str
    published_date: Optional[date] = None
    page_count: int
    language: str
    is_active: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class BookListResponse(BaseModel):
    items: list[BookResponse]
    total: int
    page: int
    limit: int
    pages: int

class BookCreate(BaseModel):
    title: str
    author: str
    isbn: str
    description: str = ""
    price: float
    stock_quantity: int = 0
    cover_image_url: str = ""
    category: str
    publisher: str = ""
    published_date: Optional[str] = None
    page_count: int = 0
    language: str = "English"

class BookUpdate(BaseModel):
    title: Optional[str] = None
    author: Optional[str] = None
    isbn: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    stock_quantity: Optional[int] = None
    cover_image_url: Optional[str] = None
    category: Optional[str] = None
    publisher: Optional[str] = None
    published_date: Optional[str] = None
    page_count: Optional[int] = None
    language: Optional[str] = None
