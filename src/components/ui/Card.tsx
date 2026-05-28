import { type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  padding?: 'sm' | 'md' | 'lg' | 'none';
}

const paddingClasses = {
  none: '',
  sm: 'p-4',
  md: 'p-5',
  lg: 'p-6',
};

/**
 * Base card container with soft shadow and rounded corners per design spec.
 */
export function Card({ children, padding = 'md', className, ...props }: CardProps) {
  return (
    <div
      {...props}
      className={clsx(
        'bg-white rounded-3xl',
        'shadow-[0px_10px_30px_rgba(94,106,210,0.04)]',
        paddingClasses[padding],
        className
      )}
    >
      {children}
    </div>
  );
}
