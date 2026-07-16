import { Link } from 'react-router-dom';
import { formatCurrency } from '../../utils/helpers';
import type { Book } from '../../types';

interface BookCardProps {
  book: Book;
}

export default function BookCard({ book }: BookCardProps) {
  return (
    <Link
      to={`/books/${book.id}`}
      className="card hover:shadow-lg transition-shadow duration-200 group flex flex-col"
    >
      <div className="aspect-[2/3] bg-gradient-to-br from-primary-100 to-primary-50 rounded-lg mb-4 flex items-center justify-center overflow-hidden">
        {book.cover_image_url ? (
          <img
            src={book.cover_image_url}
            alt={book.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="text-center p-4">
            <span className="text-4xl">📖</span>
            <p className="text-sm text-primary-700 mt-2 font-medium line-clamp-2">{book.title}</p>
          </div>
        )}
      </div>
      <h3 className="font-semibold text-gray-900 line-clamp-2 mb-1 group-hover:text-primary-600 transition-colors">
        {book.title}
      </h3>
      <p className="text-sm text-gray-500 mb-2">{book.author}</p>
      <div className="flex items-center justify-between mt-auto">
        <span className="text-lg font-bold text-primary-600">{formatCurrency(book.price)}</span>
        <span className={`text-xs px-2 py-1 rounded-full ${
          book.stock_quantity > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
        }`}>
          {book.stock_quantity > 0 ? `${book.stock_quantity} in stock` : 'Out of stock'}
        </span>
      </div>
    </Link>
  );
}
