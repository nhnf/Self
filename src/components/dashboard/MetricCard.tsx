import { type ReactNode } from 'react';
import { Card } from '@/components/ui/Card';
import { clsx } from 'clsx';

interface MetricCardProps {
  title: string;
  value: string;
  icon: ReactNode;
  trend?: 'up' | 'down' | 'neutral';
  colorClass?: string;
}

/**
 * Summary metric widget for the dashboard header area.
 */
export function MetricCard({ title, value, icon, colorClass = 'text-accent' }: MetricCardProps) {
  return (
    <Card padding="md" className="flex flex-col gap-3">
      <div className={clsx('w-9 h-9 rounded-xl flex items-center justify-center bg-slate-50', colorClass)}>
        {icon}
      </div>
      <div>
        <p className="text-xs text-slate-400 font-medium">{title}</p>
        <p className="text-lg font-bold text-slate-800 mt-0.5 leading-tight">{value}</p>
      </div>
    </Card>
  );
}
