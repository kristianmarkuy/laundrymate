import React from 'react';
import { Search, Filter, Star } from 'lucide-react';

interface FilterBarProps {
  searchTerm: string;
  onSearchChange: (term: string) => void;
  selectedRating: number | null;
  onRatingChange: (rating: number | null) => void;
  sortBy: string;
  onSortChange: (sort: string) => void;
}

export default function FilterBar({
  searchTerm,
  onSearchChange,
  selectedRating,
  onRatingChange,
  sortBy,
  onSortChange
}: FilterBarProps) {
  const ratingFilters = [
    { value: null, label: 'All Reviews' },
    { value: 5, label: '5 Stars' },
    { value: 4, label: '4 Stars' },
    { value: 3, label: '3 Stars' },
    { value: 2, label: '2 Stars' },
    { value: 1, label: '1 Star' },
  ];

  const sortOptions = [
    { value: 'newest', label: 'Newest First' },
    { value: 'oldest', label: 'Oldest First' },
    { value: 'highest', label: 'Highest Rating' },
    { value: 'lowest', label: 'Lowest Rating' },
    { value: 'helpful', label: 'Most Helpful' },
  ];

  return (
    <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm mb-6">
      <div className="flex flex-col lg:flex-row gap-4">
        <div className="flex-1">
          <label htmlFor="review-search" className="block text-sm font-medium text-gray-700 mb-1">
            Search reviews
          </label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" aria-hidden="true" />
            <input
              id="review-search"
              type="search"
              placeholder="Search reviews..."
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-gray-400" aria-hidden="true" />
            <span id="rating-filter-label" className="text-sm font-medium text-gray-700">Filter:</span>
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-labelledby="rating-filter-label">
            {ratingFilters.map((filter) => (
              <button
                key={filter.value || 'all'}
                type="button"
                aria-pressed={selectedRating === filter.value}
                onClick={() => onRatingChange(filter.value)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  selectedRating === filter.value
                    ? 'bg-blue-100 text-blue-700 border border-blue-200'
                    : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                }`}
              >
                {filter.value && (
                  <span className="flex items-center gap-1">
                    <Star className="w-3 h-3 fill-current" aria-hidden="true" />
                    <span>{filter.value}</span>
                  </span>
                )}
                {!filter.value && filter.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
          <label htmlFor="review-sort" className="text-sm font-medium text-gray-700">
            Sort
          </label>
          <select
            id="review-sort"
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
            className="px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-sm"
          >
            {sortOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
