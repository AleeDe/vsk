import React from 'react';
import { cn } from '../../lib/utils';
import { cva, type VariantProps } from 'class-variance-authority';

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full font-semibold border',
  {
    variants: {
      variant: {
        default:  'bg-primary-50 text-primary-700 border-primary-100',
        teal:     'bg-teal-50 text-teal-700 border-teal-100',
        green:    'bg-green-50 text-green-700 border-green-100',
        amber:    'bg-amber-50 text-amber-700 border-amber-100',
        red:      'bg-red-50 text-red-700 border-red-100',
        gray:     'bg-gray-100 text-gray-600 border-gray-200',
        purple:   'bg-purple-50 text-purple-700 border-purple-100',
        dark:     'bg-gray-900 text-white border-gray-800',
        gradient: 'bg-gradient-to-r from-primary-600 to-teal-600 text-white border-transparent',
        outline:  'bg-transparent border-current',
        // Status variants
        draft:    'bg-gray-100 text-gray-600 border-gray-200',
        pending:  'bg-amber-50 text-amber-700 border-amber-100',
        active:   'bg-green-50 text-green-700 border-green-100',
        rejected: 'bg-red-50 text-red-700 border-red-100',
        cancelled:'bg-gray-100 text-gray-500 border-gray-200',
        // Type badges
        service:  'bg-primary-600 text-white border-transparent',
        product:  'bg-teal-600 text-white border-transparent',
      },
      size: {
        xs: 'px-1.5 py-0 text-[10px]',
        sm: 'px-2 py-0.5 text-xs',
        md: 'px-2.5 py-0.5 text-xs',
        lg: 'px-3 py-1 text-sm',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'md',
    },
  }
);

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {
  dot?: boolean;
}

const Badge: React.FC<BadgeProps> = ({ className, variant, size, dot, children, ...props }) => {
  return (
    <span className={cn(badgeVariants({ variant, size }), className)} {...props}>
      {dot && (
        <span className={cn(
          'w-1.5 h-1.5 rounded-full',
          variant === 'active'   ? 'bg-green-500' :
          variant === 'pending'  ? 'bg-amber-500' :
          variant === 'rejected' ? 'bg-red-500'   :
          variant === 'service'  ? 'bg-white'      :
          variant === 'product'  ? 'bg-white'      : 'bg-current'
        )} />
      )}
      {children}
    </span>
  );
};

export { Badge, badgeVariants };
