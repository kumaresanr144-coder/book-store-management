import { useState } from 'react';
import type { BookFilters } from '../../types';

interface BookFiltersProps {
  categories: string[];
  filters: BookFilters;
  onFilterChange: (filters: BookFilters) => void;
}

export default function BookFilters({ categories, filters, onFilterChange }: BookFiltersProps) {
  const [localFilters, setLocalFilters] = useState<BookFilters>(filters);

  const handleChange = (key: keyof BookFilters, value: string | number | undefined) => {
    const updated = { ...localFilters, [key]: value, page: 1 };
    setLocalFilters(updated);
    onFilterChange(updated);
  };

  const clearFilters = () => {
    const reset: BookFilters = { page: 1, limit: 12 };
    setLocalFilters(reset);
    onFilterChange(reset);
  };

  return (
    <div className="space-y-6">
      {/* Category Filter */}
      <div>
        <h4 className="text-sm font-semibold text-gray-700 mb-2">Category</h4>
        <select
          value={localFilters.category || ''}
          onChange={(e) => handleChange('category', e.target.value || undefined)}
          className="input-field"
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
      </div>

      {/* Price Range */}
      <div>
        <h4 className="text-sm font-semibold text-gray-700 mb-2">Price Range</h4>
        <div className="flex items-center space-x-2">
          <input
            type="number"
            placeholder="Min"
            value={localFilters.min_price || ''}
            onChange={(e) => handleChange('min_price', e.target.value ? Number(e.target.value) : undefined)}
            className="input-field w-24"
          />
          <span className="text-gray-400">—</span>
          <input
            type="number"
            placeholder="Max"
            value={localFilters.max_price || ''}
            onChange={(e) => handleChange('max_price', e.target.value ? Number(e.target.value) : undefined)}
            className="input-field w-24"
          />
        </div>
      </div>

      {/* Sort */}
      <div>
        <h4 className="text-sm font-semibold text-gray-700 mb-2">Sort By</h4>
        <select
          value={`${localFilters.sort_by || 'title'}-${localFilters.order || 'asc'}`}
          onChange={(e) => {
            const [sort_by, order] = e.target.value.split('-') as [BookFilters['sort_by'], BookFilters['order']];
            const updated = { ...localFilters, sort_by, order, page: 1 };
            setLocalFilters(updated);
            onFilterChange(updated);
          }}
          className="input-field"
        >
          <option value="title-asc">Title (A-Z)</option>
          <option value="title-desc">Title (Z-A)</option>
          <option value="price-asc">Price (Low to High)</option>
          <option value="price-desc">Price (High to Low)</option>
          <option value="published_date-desc">Newest First</option>
          <option value="published_date-asc">Oldest First</option>
        </select>
      </div>

      <button onClick={clearFilters} className="btn-secondary w-full text-sm">
        Clear Filters
      </button>
    </div>
  );
}
