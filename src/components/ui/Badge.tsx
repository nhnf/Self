import { clsx } from 'clsx';

type BadgeVariant = 'income' | 'expense' | 'transfer' | 'normal' | 'warning' | 'overbudget' | 'default';

interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
  className?: string;
}

const variantClasses: Record<BadgeVariant, string> = {
  income: 'bg-emerald-50 text-emerald-600',
  expense: 'bg-red-50 text-red-500',
  transfer: 'bg-blue-50 text-blue-500',
  normal: 'bg-emerald-50 text-emerald-600',
  warning: 'bg-yellow-50 text-yellow-600',
  overbudget: 'bg-red-50 text-red-500',
  default: 'bg-slate-100 text-slate-600',
};

export function Badge({ variant = 'default', children, className }: BadgeProps) {
  return (
    <span
      className={clsx(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
        variantClasses[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
