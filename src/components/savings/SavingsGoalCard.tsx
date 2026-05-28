import { Trash2, Plus, Minus } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Button } from '@/components/ui/Button';
import { formatCurrency, formatDate } from '@/lib/formatters';
import type { SavingsGoal } from '@/types';

interface SavingsGoalCardProps {
  goal: SavingsGoal;
  onAllocate: (id: string) => void;
  onWithdraw: (id: string) => void;
  onDelete: (id: string) => void;
  currency?: string;
}

/**
 * Card displaying a savings goal with progress bar and fund management actions.
 */
export function SavingsGoalCard({ goal, onAllocate, onWithdraw, onDelete, currency = 'IDR' }: SavingsGoalCardProps) {
  const percent = goal.target_amount > 0 ? Math.min(100, (goal.current_amount / goal.target_amount) * 100) : 0;
  const remaining = Math.max(0, goal.target_amount - goal.current_amount);

  const variant = percent >= 100 ? 'normal' : percent >= 75 ? 'warning' : 'normal';

  return (
    <Card padding="md" className="flex flex-col gap-3">
      <div className="flex items-start justify-between">
        <div>
          <p className="font-semibold text-slate-800">{goal.title}</p>
          {goal.target_date && (
            <p className="text-xs text-slate-400 mt-0.5">Target: {formatDate(goal.target_date)}</p>
          )}
        </div>
        <button
          onClick={() => onDelete(goal.id)}
          className="p-1.5 text-slate-300 hover:text-red-400 transition-colors rounded-lg hover:bg-red-50"
          aria-label={`Hapus target ${goal.title}`}
        >
          <Trash2 size={14} />
        </button>
      </div>

      <ProgressBar value={goal.current_amount} max={goal.target_amount} variant={variant} />

      <div className="flex justify-between text-sm">
        <span className="text-slate-500">
          Terkumpul: <span className="font-semibold text-slate-700">{formatCurrency(goal.current_amount, currency)}</span>
        </span>
        <span className="text-slate-400 text-xs">
          {Math.round(percent)}% dari {formatCurrency(goal.target_amount, currency)}
        </span>
      </div>

      {remaining > 0 && (
        <p className="text-xs text-slate-400">
          Kurang: <span className="text-accent font-medium">{formatCurrency(remaining, currency)}</span>
        </p>
      )}

      <div className="flex gap-2 mt-1">
        <Button variant="secondary" size="sm" onClick={() => onAllocate(goal.id)} className="flex-1">
          <Plus size={14} /> Setor
        </Button>
        <Button variant="ghost" size="sm" onClick={() => onWithdraw(goal.id)} className="flex-1">
          <Minus size={14} /> Tarik
        </Button>
      </div>
    </Card>
  );
}
