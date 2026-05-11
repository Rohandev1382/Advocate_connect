import React from 'react';
import { StarIcon } from './icons';

interface RatingProps {
  rating: number;
  maxRating?: number;
  showText?: boolean;
  reviewCount?: number;
}

const Rating: React.FC<RatingProps> = ({ rating, maxRating = 5, showText = true, reviewCount }) => {
  return (
    <div className="flex items-center space-x-1 text-slate-600">
      {showText && <span className="font-bold text-amber-500">{rating.toFixed(1)}</span>}
      <div className="flex">
        {[...Array(maxRating)].map((_, index) => {
          const starValue = index + 1;
          return (
            <StarIcon 
              key={index} 
              className={`h-5 w-5 ${rating >= starValue ? 'text-amber-400' : 'text-slate-300'}`}
              isFilled={rating >= starValue}
            />
          );
        })}
      </div>
      {reviewCount !== undefined && <span className="text-sm text-slate-500">({reviewCount} reviews)</span>}
    </div>
  );
};

export default Rating;