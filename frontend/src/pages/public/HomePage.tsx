import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { bookApi } from '../../api/bookApi';
import SearchBar from '../../components/books/SearchBar';
import BookGrid from '../../components/books/BookGrid';
import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import type { BookFilters } from '../../types';

const CATEGORIES = ['Fiction', 'Non-Fiction', 'Science', 'Technology', 'History', 'Philosophy', 'Art', 'Biography', 'Fantasy', 'Mystery'];

export default function HomePage() {
  const navigate = useNavigate();

  const { data: featuredBooks, isLoading } = useQuery({
    queryKey: ['books', 'featured'],
    queryFn: () => bookApi.getBooks({ limit: 8, sort_by: 'published_date', order: 'desc' }),
  });

  const handleSearch = useCallback(
    (query: string) => {
      navigate(`/books?search=${encodeURIComponent(query)}`);
    },
    [navigate]
  );

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary-600 via-primary-700 to-primary-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="max-w-2xl">
            <h1 className="text-4xl md:text-5xl font-extrabold leading-tight">
              Discover Your Next Great Read
            </h1>
            <p className="mt-4 text-lg text-primary-100">
              Thousands of books at your fingertips. Browse, discover, and get lost in the world of literature.
            </p>
            <div className="mt-8 max-w-md">
              <SearchBar onSearch={handleSearch} placeholder="Search by title, author, or ISBN..." />
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Browse Categories</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat}
              to={`/books?category=${encodeURIComponent(cat)}`}
              className="card hover:shadow-md transition-shadow text-center py-8 group"
            >
              <span className="text-3xl block mb-2">
                {cat === 'Fiction' ? '📖' : cat === 'Science' ? '🔬' : cat === 'Technology' ? '💻' : cat === 'History' ? '🏛️' : cat === 'Fantasy' ? '🐉' : cat === 'Mystery' ? '🔍' : '📚'}
              </span>
              <span className="font-medium text-gray-700 group-hover:text-primary-600 transition-colors">{cat}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Books */}
      <section className="bg-gray-50 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">New Arrivals</h2>
            <Link to="/books" className="text-primary-600 hover:text-primary-700 font-medium">
              View All →
            </Link>
          </div>
          <BookGrid books={featuredBooks?.items || []} isLoading={isLoading} />
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <h2 className="text-3xl font-bold text-gray-900">Ready to Start Reading?</h2>
        <p className="mt-3 text-gray-500 max-w-lg mx-auto">
          Join thousands of readers who have discovered their favorite books at BookHaven.
        </p>
        <Link to="/books" className="btn-primary inline-block mt-6 text-lg px-8 py-3">
          Browse All Books
        </Link>
      </section>
    </div>
  );
}
