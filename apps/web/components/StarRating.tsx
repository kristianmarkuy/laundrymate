import React from 'react';
import { Star } from 'lucide-react';

interface StarRatingProps {
  rating: number;
  maxRating?: number;
  size?: 'sm' | 'md' | 'lg';
  showNumber?: boolean;
}

export default function StarRating({ 
  rating, 
  maxRating = 5, 
  size = 'md', 
  showNumber = false 
}: StarRatingProps) {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6'
  };

  const textSizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg'
  };

  return (
    <div
      className="flex items-center gap-1"
      role="img"
      aria-label={`${rating.toFixed(1)} out of ${maxRating} stars`}
    >
      <div className="flex" aria-hidden="true">
        {[...Array(maxRating)].map((_, index) => {
          const isFilled = index < Math.floor(rating);
          const isHalfFilled = index < rating && index >= Math.floor(rating);
          
          return (
            <div key={index} className="relative">
              <Star 
                className={`${sizeClasses[size]} text-gray-300`}
                fill="currentColor"
              />
              {(isFilled || isHalfFilled) && (
                <Star 
                  className={`${sizeClasses[size]} absolute top-0 left-0 text-yellow-400`}
                  fill="currentColor"
                  style={{
                    clipPath: isHalfFilled ? 'inset(0 50% 0 0)' : 'none'
                  }}
                />
              )}
            </div>
          );
        })}
      </div>
      {showNumber && (
        <span className={`${textSizeClasses[size]} text-gray-600 font-medium ml-1`}>
          {rating.toFixed(1)}
        </span>
      )}
    </div>
  );
}
