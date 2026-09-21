import React from 'react';
import { Star, TrendingUp, Users, Award } from 'lucide-react';
import StarRating from './StarRating';

interface ReviewsHeaderProps {
  totalReviews: number;
  averageRating: number;
  ratingDistribution: { [key: number]: number };
}

export default function ReviewsHeader({ 
  totalReviews, 
  averageRating, 
  ratingDistribution 
}: ReviewsHeaderProps) {
  const ratingPercentages = Object.entries(ratingDistribution)
    .sort(([a], [b]) => Number(b) - Number(a))
    .map(([rating, count]) => ({
      rating: Number(rating),
      count,
      percentage: Math.round((count / totalReviews) * 100)
    }));

  return (
    <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg text-white p-4 sm:p-8 mb-4">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Award className="w-8 h-8 text-blue-200" aria-hidden="true" />
            <h1 className="text-2xl sm:text-3xl font-bold">Customer Reviews</h1>
          </div>
          
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 mb-6">
            <div className="text-center">
              <div className="text-4xl font-bold mb-1">{averageRating.toFixed(1)}</div>
              <StarRating rating={averageRating} size="lg" />
            </div>
            
            <div className="hidden sm:block h-16 w-px bg-blue-400" aria-hidden="true"></div>
            
            <div className="text-center">
              <div className="text-2xl font-bold mb-1">{totalReviews.toLocaleString()}</div>
              <div className="text-blue-200 text-sm">Total Reviews</div>
            </div>
          </div>

          <div className="flex items-center gap-6 text-sm">
            {/* <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-green-300" />
              <span className="text-blue-100">98% Positive Feedback</span>
            </div> */}
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-blue-300" />
              <span className="text-blue-100">Verified Customers</span>
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-lg font-semibold mb-4">Rating Distribution</h3>
          <div className="space-y-3">
            {ratingPercentages.map(({ rating, count, percentage }) => (
              <div key={rating} className="flex items-center gap-3">
                <div className="flex items-center gap-1 w-16">
                  <span className="text-sm font-medium">{rating}</span>
                  <Star className="w-3 h-3 fill-current text-yellow-300" />
                </div>
                
                <div className="flex-1">
                  <div className="bg-blue-800 rounded-full h-2 overflow-hidden">
                    <div 
                      className="bg-yellow-300 h-full transition-all duration-700 ease-out"
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                </div>
                
                <div className="text-sm text-blue-200 w-12 text-right">
                  {percentage}%
                </div>
                
                <div className="text-sm text-blue-300 w-8 text-right">
                  ({count})
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}