'use client';

import { Star } from 'lucide-react';

interface StarRatingProps {
  rating: number;
  maxRating?: number;
  size?: 'sm' | 'md' | 'lg';
  showValue?: boolean;
  interactive?: boolean;
  onChange?: (rating: number) => void;
}

const sizes = {
  sm: 'h-4 w-4',
  md: 'h-5 w-5',
  lg: 'h-6 w-6',
} as const;

export function StarRating({
  rating,
  maxRating = 5,
  size = 'md',
  showValue = false,
  interactive = false,
  onChange,
}: StarRatingProps) {
  const handleClick = (value: number) => {
    if (interactive && onChange) {
      onChange(value);
    }
  };

  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: maxRating }, (_, i) => {
        const starValue = i + 1;
        const isFilled = starValue <= Math.round(rating);
        const isPartial = starValue > Math.floor(rating) && starValue <= Math.ceil(rating);
        const partialWidth = isPartial ? ((rating % 1) * 100).toFixed(0) : '0';

        return (
          <button
            key={starValue}
            type="button"
            onClick={() => handleClick(starValue)}
            disabled={!interactive}
            className={`relative transition-transform ${
              interactive ? 'cursor-pointer hover:scale-110' : 'cursor-default'
            }`}
          >
            <Star
              className={`${sizes[size]} ${isFilled || isPartial ? 'text-yellow-400' : 'text-gray-300'}`}
              fill={isFilled ? 'currentColor' : 'none'}
              strokeWidth={isFilled || isPartial ? 0 : 1.5}
            />

            {isPartial && (
              <div className="absolute inset-0 overflow-hidden" style={{ width: `${partialWidth}%` }}>
                <Star className={`${sizes[size]} text-yellow-400`} fill="currentColor" />
              </div>
            )}
          </button>
        );
      })}

      {showValue && (
        <span className="ml-2 text-sm font-medium text-gray-700">
          {rating.toFixed(1)} / {maxRating}
        </span>
      )}
    </div>
  );
}

export default StarRating;
