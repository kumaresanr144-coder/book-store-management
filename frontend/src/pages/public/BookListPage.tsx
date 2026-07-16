import { useState, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { bookApi } from '../../api/bookApi';
import BookGrid from '../../components/books/BookGrid';
import BookFilters from '../../components/books/BookFilters';
import SearchBar from '../../components/books/SearchBar';
import Pagination from '../../components/common/Pagination';
import type { BookFilters as BookFiltersType } from '../../types';

export default function BookListPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [filters, setFilters] = useState<BookFiltersType>({
    search: searchParams.get('search') || undefined,
    category: searchParams.get('category') || undefined,
    sort_by: (searchParams.get('sort_by') as BookFiltersType['sort_by']) || 'title',
    order: (searchParams.get('order') as BookFiltersType['order']) || 'asc',
    page: Number(searchParams.get('page')) || 1,
    limit: 12,
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: bookApi.getCategories,
  });

  const { data, isLoading } = useQuery({
    queryKey: ['books', filters],
    queryFn: () => bookApi.getBooks(filters),
  });

  const handleSearch = useCallback((query: string) => {
    setFilters((prev) => ({ ...prev, search: query || undefined, page: 1 }));
  }, []);

  const handleFilterChange = useCallback((newFilters: BookFiltersType) => {
    setFilters(newFilters);
    const params = new URLSearchParams();
    if (newFilters.search) params.set('search', newFilters.search);
    if (newFilters.category) params.set('category', newFilters.category);
    if (newFilters.sort_by) params.set('sort_by', newFilters.sort_by);
    if (newFilters.order) params.set('order', newFilters.order);
    if (newFilters.page) params.set('page', String(newFilters.page));
    setSearchParams(params);
  }, [setSearchParams]);

  const handlePageChange = useCallback((page: number) => {
    setFilters((prev) => {
      const updated = { ...prev, page };
      const params = new URLSearchParams();
      if (updated.search) params.set('search', updated.search);
      if (updated.category) params.set('category', updated.category);
      if (updated.sort_by) params.set('sort_by', updated.sort_by);
      if (updated.order) params.set('order', updated.order);
      params.set('page', String(page));
      setSearchParams(params);
      return updated;
    });
  }, [setSearchParams]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Browse Books</h1>

      <div className="mb-6">
        <SearchBar onSearch={handleSearch} />
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Filters Sidebar */}
        <aside className="lg:w-64 flex-shrink-0">
          <BookFilters
            categories={categories.length > 0 ? categories : ['Fiction', 'Non-Fiction', 'Science', 'Technology', 'History', 'Philosophy', 'Art', 'Biography', 'Fantasy', 'Mystery']}
            filters={filters}
            onFilterChange={handleFilterChange}
          />
        </aside>

        {/* Book Grid */}
        <div className="flex-grow">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-gray-500">
              {data ? `${data.total} book${data.total !== 1 ? 's' : ''} found` : ''}
            </p>
          </div>
          <BookGrid books={data?.items || []} isLoading={isLoading} />
          {data && (
            <Pagination
              page={data.page}
              totalPages={data.pages}
              onPageChange={handlePageChange}
            />
          )}
        </div>
      </div>
    </div>
  );
}
