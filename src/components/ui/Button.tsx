import React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none select-none',
  {
    variants: {
      variant: {
        primary:   'bg-primary-600 text-white hover:bg-primary-700 active:bg-primary-800 shadow-blue hover:shadow-glow-blue hover:-translate-y-0.5',
        secondary: 'bg-white text-primary-600 border-2 border-primary-600 hover:bg-primary-50 active:bg-primary-100 hover:-translate-y-0.5',
        teal:      'bg-teal-600 text-white hover:bg-teal-700 shadow-teal hover:shadow-glow-teal hover:-translate-y-0.5',
        ghost:     'text-gray-700 hover:bg-gray-100 active:bg-gray-200',
        danger:    'bg-red-600 text-white hover:bg-red-700 shadow-sm hover:-translate-y-0.5',
        outline:   'bg-transparent text-gray-700 border border-gray-200 hover:bg-gray-50 hover:border-gray-300',
        gradient:  'bg-gradient-to-r from-primary-600 to-teal-600 text-white hover:opacity-90 shadow-blue hover:-translate-y-0.5',
        glass:     'glass text-white hover:bg-white/20 border-white/20',
        'glass-dark': 'glass-dark text-white hover:bg-white/10',
        link:      'text-primary-600 hover:text-primary-700 underline-offset-4 hover:underline p-0 h-auto',
      },
      size: {
        xs:  'h-7  px-3 text-xs',
        sm:  'h-9  px-4 text-sm',
        md:  'h-11 px-5 text-sm',
        lg:  'h-13 px-7 text-base',
        xl:  'h-14 px-8 text-base',
        icon:'h-10 w-10 p-0',
        'icon-sm': 'h-8 w-8 p-0',
        'icon-lg': 'h-12 w-12 p-0',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, loading, leftIcon, rightIcon, children, disabled, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(buttonVariants({ variant, size }), className)}
        disabled={disabled || loading}
        {...props}
      >
        {loading ? (
          <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
        ) : leftIcon}
        {children}
        {!loading && rightIcon}
      </button>
    );
  }
);

Button.displayName = 'Button';

export { Button, buttonVariants };
