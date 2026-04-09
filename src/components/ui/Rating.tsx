import React from 'react';
import { cn } from '../../lib/utils';
import { Star } from 'lucide-react';

interface RatingProps {
  value: number;
  max?: number;
  size?: 'sm' | 'md' | 'lg';
  showValue?: boolean;
  count?: number;
  className?: string;
}

const Rating: React.FC<RatingProps> = ({
  value,
  max = 5,
  size = 'sm',
  showValue = true,
  count,
  className,
}) => {
  const sizeMap = { sm: 12, md: 16, lg: 20 };
  const iconSize = sizeMap[size];

  return (
    <div className={cn('flex items-center gap-1', className)}>
      <div className="flex items-center gap-0.5">
        {Array.from({ length: max }).map((_, i) => (
          <Star
            key={i}
            size={iconSize}
            className={i < Math.round(value) ? 'text-amber-400 fill-amber-400' : 'text-gray-200 fill-gray-200'}
          />
        ))}
      </div>
      {showValue && (
        <span className={cn(
          'font-semibold text-gray-700',
          size === 'sm' ? 'text-xs' : size === 'md' ? 'text-sm' : 'text-base'
        )}>
          {value.toFixed(1)}
        </span>
      )}
      {count !== undefined && (
        <span className={cn(
          'text-gray-400',
          size === 'sm' ? 'text-xs' : 'text-sm'
        )}>
          ({count.toLocaleString()})
        </span>
      )}
    </div>
  );
};

export { Rating };
