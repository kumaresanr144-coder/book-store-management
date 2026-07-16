import asyncio
import sys
from datetime import date

if sys.platform == "win32":
    asyncio.set_event_loop_policy(asyncio.WindowsSelectorEventLoopPolicy())

from app.core.database import engine, async_session
from app.core.security import hash_password
from app.models import Base
from app.models.user import User
from app.models.book import Book
from app.models.cart import CartItem
from app.models.order import Order, OrderItem
from app.models.review import Review

SAMPLE_BOOKS = [
    {"title": "The Great Gatsby", "author": "F. Scott Fitzgerald", "isbn": "978-0743273565", "description": "A story of the fabulously wealthy Jay Gatsby and his love for the beautiful Daisy Buchanan.", "price": 12.99, "stock_quantity": 25, "category": "Fiction", "publisher": "Scribner", "published_date": date(1925, 4, 10), "page_count": 180, "language": "English"},
    {"title": "To Kill a Mockingbird", "author": "Harper Lee", "isbn": "978-0446310789", "description": "The unforgettable novel of a childhood in a sleepy Southern town and the crisis of conscience that rocked it.", "price": 14.99, "stock_quantity": 30, "category": "Fiction", "publisher": "Grand Central", "published_date": date(1960, 7, 11), "page_count": 281, "language": "English"},
    {"title": "1984", "author": "George Orwell", "isbn": "978-0451524935", "description": "A dystopian social science fiction novel and cautionary tale about totalitarianism.", "price": 9.99, "stock_quantity": 40, "category": "Fiction", "publisher": "Signet Classic", "published_date": date(1949, 6, 8), "page_count": 328, "language": "English"},
    {"title": "A Brief History of Time", "author": "Stephen Hawking", "isbn": "978-0553380163", "description": "A landmark volume in science writing by one of the great minds of our time.", "price": 18.99, "stock_quantity": 15, "category": "Science", "publisher": "Bantam", "published_date": date(1988, 3, 1), "page_count": 256, "language": "English"},
    {"title": "Clean Code", "author": "Robert C. Martin", "isbn": "978-0132350884", "description": "A handbook of agile software craftsmanship.", "price": 39.99, "stock_quantity": 20, "category": "Technology", "publisher": "Prentice Hall", "published_date": date(2008, 8, 1), "page_count": 464, "language": "English"},
    {"title": "Sapiens", "author": "Yuval Noah Harari", "isbn": "978-0062316097", "description": "A brief history of humankind — how our species came to dominate the world.", "price": 24.99, "stock_quantity": 35, "category": "History", "publisher": "Harper", "published_date": date(2015, 2, 10), "page_count": 464, "language": "English"},
    {"title": "The Art of War", "author": "Sun Tzu", "isbn": "978-1590302255", "description": "An ancient Chinese military treatise that has become a classic of strategy.", "price": 8.99, "stock_quantity": 50, "category": "Philosophy", "publisher": "Shambhala", "published_date": date(500, 1, 1), "page_count": 273, "language": "English"},
    {"title": "The Catcher in the Rye", "author": "J.D. Salinger", "isbn": "978-0316769480", "description": "The story of Holden Caulfield's experiences in New York City.", "price": 11.99, "stock_quantity": 22, "category": "Fiction", "publisher": "Little, Brown", "published_date": date(1951, 7, 16), "page_count": 214, "language": "English"},
    {"title": "Thinking, Fast and Slow", "author": "Daniel Kahneman", "isbn": "978-0374533557", "description": "A tour of the mind and the two systems that drive the way we think.", "price": 16.99, "stock_quantity": 18, "category": "Non-Fiction", "publisher": "FSG", "published_date": date(2013, 4, 2), "page_count": 499, "language": "English"},
    {"title": "The Hobbit", "author": "J.R.R. Tolkien", "isbn": "978-0547928227", "description": "A fantasy novel about the quest of home-loving hobbit Bilbo Baggins.", "price": 13.99, "stock_quantity": 28, "category": "Fantasy", "publisher": "Houghton Mifflin", "published_date": date(1937, 9, 21), "page_count": 310, "language": "English"},
    {"title": "Gone Girl", "author": "Gillian Flynn", "isbn": "978-0307588371", "description": "A thriller about the disappearance of Amy Dunne on her fifth wedding anniversary.", "price": 10.99, "stock_quantity": 12, "category": "Mystery", "publisher": "Crown", "published_date": date(2014, 4, 22), "page_count": 432, "language": "English"},
    {"title": "The Road", "author": "Cormac McCarthy", "isbn": "978-0307387899", "description": "A post-apocalyptic novel about a father and son's journey through a devastated America.", "price": 15.99, "stock_quantity": 0, "category": "Fiction", "publisher": "Vintage", "published_date": date(2007, 3, 28), "page_count": 287, "language": "English"},
]

async def seed():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
        await conn.run_sync(Base.metadata.create_all)

    async with async_session() as db:
        # Create admin
        admin = User(
            email="admin@bookhaven.com",
            password_hash=hash_password("admin123"),
            first_name="Admin",
            last_name="User",
            role="admin",
        )
        db.add(admin)

        # Create customer
        customer = User(
            email="customer@bookhaven.com",
            password_hash=hash_password("customer123"),
            first_name="Jane",
            last_name="Doe",
            role="customer",
        )
        db.add(customer)

        # Create books
        for bd in SAMPLE_BOOKS:
            db.add(Book(**bd))

        await db.commit()

    print("Database seeded successfully!")
    print("  Admin: admin@bookhaven.com / admin123")
    print("  Customer: customer@bookhaven.com / customer123")
    print(f"  Books: {len(SAMPLE_BOOKS)} books added")

if __name__ == "__main__":
    asyncio.run(seed())
