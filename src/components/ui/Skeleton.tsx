import React from 'react';
import { cn } from '../../lib/utils';

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  width?: string;
  height?: string;
  rounded?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full';
}

const Skeleton: React.FC<SkeletonProps> = ({
  className,
  width,
  height,
  rounded = 'lg',
  style,
  ...props
}) => (
  <div
    className={cn(
      'skeleton',
      rounded === 'sm'   && 'rounded-sm',
      rounded === 'md'   && 'rounded-md',
      rounded === 'lg'   && 'rounded-lg',
      rounded === 'xl'   && 'rounded-xl',
      rounded === '2xl'  && 'rounded-2xl',
      rounded === 'full' && 'rounded-full',
      className
    )}
    style={{ width, height, ...style }}
    {...props}
  />
);

// Pre-built card skeleton
const CardSkeleton: React.FC<{ className?: string }> = ({ className }) => (
  <div className={cn('bg-white rounded-2xl shadow-card overflow-hidden', className)}>
    <Skeleton height="220px" rounded="2xl" className="rounded-none" />
    <div className="p-4 space-y-3">
      <div className="flex gap-2">
        <Skeleton width="60px" height="22px" rounded="full" />
        <Skeleton width="80px" height="22px" rounded="full" />
      </div>
      <Skeleton height="20px" rounded="md" />
      <Skeleton height="16px" width="70%" rounded="md" />
      <div className="flex justify-between items-center pt-1">
        <Skeleton height="24px" width="100px" rounded="md" />
        <Skeleton height="36px" width="90px" rounded="xl" />
      </div>
    </div>
  </div>
);

const StatSkeleton: React.FC = () => (
  <div className="bg-white rounded-2xl p-5 shadow-card space-y-3">
    <div className="flex justify-between">
      <Skeleton height="14px" width="120px" rounded="md" />
      <Skeleton height="40px" width="40px" rounded="xl" />
    </div>
    <Skeleton height="32px" width="80px" rounded="md" />
    <Skeleton height="12px" width="150px" rounded="md" />
  </div>
);

const TableRowSkeleton: React.FC<{ cols?: number }> = ({ cols = 5 }) => (
  <tr>
    {Array.from({ length: cols }).map((_, i) => (
      <td key={i} className="px-4 py-3">
        <Skeleton height="16px" rounded="md" />
      </td>
    ))}
  </tr>
);

export { Skeleton, CardSkeleton, StatSkeleton, TableRowSkeleton };
