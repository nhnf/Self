import { Trash2 } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Badge } from '@/components/ui/Badge';
import { formatCurrency } from '@/lib/formatters';
import type { Budget } from '@/types';

interface BudgetCardProps {
  budget: Budget;
  onDelete: (id: string) => void;
  currency?: string;
  status: 'normal' | 'warning' | 'overbudget';
}

const statusLabels = {
  normal: 'Aman',
  warning: 'Hampir Habis',
  overbudget: 'Melebihi Batas',
};

/**
 * Budget card with visual spending indicator and status badge.
 */
export function BudgetCard({ budget, onDelete, currency = 'IDR', status }: BudgetCardProps) {
  const spent = budget.spent ?? 0;
  const remaining = Math.max(0, budget.amount_limit - spent);

  return (
    <Card padding="md" className="flex flex-col gap-3">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center text-sm"
            style={{ backgroundColor: `${budget.category?.color_hex ?? '#5E6AD2'}18` }}
            aria-hidden="true"
          >
            {budget.category?.icon_name ?? '📦'}
          </div>
          <div>
            <p className="font-semibold text-slate-800 text-sm">{budget.category?.name ?? 'Kategori'}</p>
            <Badge variant={status} className="mt-0.5">{statusLabels[status]}</Badge>
          </div>
        </div>
        <button
          onClick={() => onDelete(budget.id)}
          className="p-1.5 text-slate-300 hover:text-red-400 transition-colors rounded-lg hover:bg-red-50"
          aria-label={`Hapus anggaran ${budget.category?.name}`}
        >
          <Trash2 size={14} />
        </button>
      </div>

      <ProgressBar value={spent} max={budget.amount_limit} variant={status} />

      <div className="flex justify-between text-xs text-slate-500">
        <span>Terpakai: <span className="font-semibold text-slate-700">{formatCurrency(spent, currency)}</span></span>
        <span>Limit: <span className="font-semibold">{formatCurrency(budget.amount_limit, currency)}</span></span>
      </div>

      {status !== 'overbudget' && (
        <p className="text-xs text-slate-400">
          Sisa: <span className="text-emerald-600 font-medium">{formatCurrency(remaining, currency)}</span>
        </p>
      )}
    </Card>
  );
}
