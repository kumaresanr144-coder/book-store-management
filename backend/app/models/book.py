from sqlalchemy import Column, Integer, String, Float, Boolean, Date, DateTime, Text, func
from sqlalchemy.orm import relationship
from app.models import Base

class Book(Base):
    __tablename__ = "books"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(500), nullable=False, index=True)
    author = Column(String(300), nullable=False, index=True)
    isbn = Column(String(20), unique=True, nullable=False)
    description = Column(Text, default="")
    price = Column(Float, nullable=False)
    stock_quantity = Column(Integer, nullable=False, default=0)
    cover_image_url = Column(String(1000), default="")
    category = Column(String(100), nullable=False, index=True)
    publisher = Column(String(300), default="")
    published_date = Column(Date, nullable=True)
    page_count = Column(Integer, default=0)
    language = Column(String(50), default="English")
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())

    cart_items = relationship("CartItem", back_populates="book")
    order_items = relationship("OrderItem", back_populates="book")
    reviews = relationship("Review", back_populates="book")
