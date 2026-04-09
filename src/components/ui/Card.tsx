import React from 'react';
import { cn } from '../../lib/utils';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hover?: boolean;
  glass?: boolean;
  bordered?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const Card: React.FC<CardProps> = ({
  className,
  hover = true,
  glass = false,
  bordered = false,
  padding = 'none',
  children,
  ...props
}) => {
  return (
    <div
      className={cn(
        'rounded-2xl overflow-hidden',
        glass ? 'glass-light' : 'bg-white',
        bordered ? 'border border-gray-100' : 'shadow-card',
        hover && 'hover-lift cursor-pointer',
        padding === 'sm' && 'p-4',
        padding === 'md' && 'p-5',
        padding === 'lg' && 'p-6',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};

const CardHeader: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className, ...props }) => (
  <div className={cn('p-5 pb-0', className)} {...props} />
);

const CardContent: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className, ...props }) => (
  <div className={cn('p-5', className)} {...props} />
);

const CardFooter: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className, ...props }) => (
  <div className={cn('p-5 pt-0', className)} {...props} />
);

const CardImage: React.FC<React.ImgHTMLAttributes<HTMLImageElement> & { aspectRatio?: string }> = ({
  className,
  aspectRatio = 'aspect-[4/3]',
  ...props
}) => (
  <div className={cn('w-full overflow-hidden', aspectRatio)}>
    <img className={cn('w-full h-full object-cover transition-transform duration-500 hover:scale-105', className)} {...props} />
  </div>
);

export { Card, CardHeader, CardContent, CardFooter, CardImage };
