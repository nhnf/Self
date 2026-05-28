import { Plus } from 'lucide-react';
import { formatCurrency } from '@/lib/formatters';

interface BalanceCircleProps {
  netBalance: number;
  totalIncome: number;
  totalExpense: number;
  currency?: string;
  onAddTransaction: () => void;
}

/**
 * Large circular balance display — hero element at the top of the dashboard.
 * Shows net balance with a gradient purple circle and income/expense ring indicator.
 */
export function BalanceCircle({
  netBalance,
  totalIncome,
  totalExpense,
  currency = 'IDR',
  onAddTransaction,
}: BalanceCircleProps) {
  // Calculate expense ratio for the SVG arc (0–1)
  const total = totalIncome + totalExpense;
  const expenseRatio = total > 0 ? Math.min(totalExpense / total, 1) : 0;

  // SVG circle arc math
  const size = 260;
  const strokeWidth = 8;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const expenseDash = expenseRatio * circumference;
  const incomeDash = circumference - expenseDash;

  return (
    <div className="flex flex-col items-center mb-8 select-none">
      {/* Outer glow ring */}
      <div className="relative" style={{ width: size, height: size }}>

        {/* SVG progress ring */}
        <svg
          width={size}
          height={size}
          className="absolute inset-0 -rotate-90"
          aria-hidden="true"
        >
          {/* Track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(94,106,210,0.12)"
            strokeWidth={strokeWidth}
          />
          {/* Income arc (green) */}
          {totalIncome > 0 && (
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="#10B981"
              strokeWidth={strokeWidth}
              strokeDasharray={`${incomeDash} ${expenseDash}`}
              strokeLinecap="round"
            />
          )}
          {/* Expense arc (red) */}
          {totalExpense > 0 && (
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="#EF4444"
              strokeWidth={strokeWidth}
              strokeDasharray={`${expenseDash} ${incomeDash}`}
              strokeDashoffset={-incomeDash}
              strokeLinecap="round"
            />
          )}
        </svg>

        {/* Main circle */}
        <div
          className="absolute inset-3 rounded-full flex flex-col items-center justify-center gap-3"
          style={{
            background: 'linear-gradient(145deg, #6C5CE7 0%, #5E6AD2 50%, #4f5bbf 100%)',
            boxShadow: '0 20px 60px rgba(94, 106, 210, 0.45), inset 0 1px 0 rgba(255,255,255,0.15)',
          }}
        >
          {/* Shine effect */}
          <div
            className="absolute top-4 left-1/2 -translate-x-1/2 w-16 h-2 rounded-full opacity-30"
            style={{ background: 'linear-gradient(90deg, transparent, white, transparent)' }}
            aria-hidden="true"
          />

          <div className="text-center px-6">
            <p className="text-white/70 text-xs font-medium tracking-wide uppercase mb-1">
              Net Balance
            </p>
            <p className="text-white font-bold leading-tight" style={{ fontSize: '1.6rem' }}>
              {formatCurrency(netBalance, currency)}
            </p>
          </div>

          {/* Add transaction button */}
          <button
            onClick={onAddTransaction}
            className="flex items-center gap-1.5 px-5 py-2 rounded-full text-sm font-medium transition-all duration-200 active:scale-95"
            style={{
              background: 'rgba(255,255,255,0.18)',
              border: '1.5px solid rgba(255,255,255,0.35)',
              color: 'white',
              backdropFilter: 'blur(8px)',
            }}
            aria-label="Tambah transaksi baru"
          >
            <Plus size={14} strokeWidth={2.5} />
            Tambah Transaksi
          </button>
        </div>
      </div>

      {/* Income / Expense legend */}
      {(totalIncome > 0 || totalExpense > 0) && (
        <div className="flex items-center gap-5 mt-3">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 flex-shrink-0" aria-hidden="true" />
            <span className="text-xs text-slate-500">
              Masuk <span className="font-semibold text-slate-700">{formatCurrency(totalIncome, currency)}</span>
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-red-400 flex-shrink-0" aria-hidden="true" />
            <span className="text-xs text-slate-500">
              Keluar <span className="font-semibold text-slate-700">{formatCurrency(totalExpense, currency)}</span>
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
