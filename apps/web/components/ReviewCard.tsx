import React from 'react';
import { ThumbsUp, MoreVertical } from 'lucide-react';
import StarRating from './StarRating';

interface Review {
  id: string;
  userName: string;
  userInitials: string;
  rating: number;
  date: string;
  title: string;
  content: string;
  helpful: number;
  verified: boolean;
}

interface ReviewCardProps {
  review: Review;
}

export default function ReviewCard({ review }: ReviewCardProps) {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  return (
    <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm hover:shadow-md transition-shadow duration-300">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-semibold text-sm">
            {review.userInitials}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-gray-900">{review.userName}</h3>
              {review.verified && (
                <span className="bg-green-100 text-green-700 text-xs px-2 py-0.5 rounded-full font-medium">
                  Verified
                </span>
              )}
            </div>
            <p className="text-sm text-gray-500">{formatDate(review.date)}</p>
          </div>
        </div>
      </div>

      {/* Rating and Title */}
      <div className="mb-3">
        <StarRating rating={review.rating} size="sm" />
        <h4 className="font-semibold text-gray-900 mt-2 leading-snug">
          {review.title}
        </h4>
      </div>

      {/* Content */}
      <p className="text-gray-700 leading-relaxed mb-4">
        {review.content}
      </p>

      {/* Footer */}
      <div className="flex items-center justify-between pt-3 border-t border-gray-50">
        <button className="flex items-center gap-2 text-gray-500 hover:text-blue-600 transition-colors group">
          <ThumbsUp className="w-4 h-4 group-hover:scale-110 transition-transform" />
          <span className="text-sm font-medium">Helpful ({review.helpful})</span>
        </button>
        <div className="text-xs text-gray-400">
          {review.helpful > 10 ? 'Highly rated review' : ''}
        </div>
      </div>
    </div>
  );
}