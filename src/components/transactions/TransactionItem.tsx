import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { formatCurrency, formatDate } from '@/lib/formatters';
import type { Transaction } from '@/types';
import { clsx } from 'clsx';

interface TransactionItemProps {
  transaction: Transaction;
  onDelete: (id: string) => Promise<void>;
  currency?: string;
}

const typeLabels = {
  income: 'Pemasukan',
  expense: 'Pengeluaran',
  transfer: 'Transfer',
};

/**
 * Single transaction row with amount, category, and delete action with confirmation.
 */
export function TransactionItem({ transaction: t, onDelete, currency = 'IDR' }: TransactionItemProps) {
  const [showConfirm, setShowConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const isIncome = t.type === 'income';
  const isTransfer = t.type === 'transfer';

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await onDelete(t.id);
    } finally {
      setIsDeleting(false);
      setShowConfirm(false);
    }
  };

  return (
    <>
      <div className="flex items-center gap-3 py-3 border-b border-slate-50 last:border-0">
        {/* Category icon */}
        <div
          className="w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0 text-base"
          style={{ backgroundColor: t.category?.color_hex ? `${t.category.color_hex}18` : '#f1f5f9' }}
          aria-hidden="true"
        >
          {t.category?.icon_name ?? (isTransfer ? '↔' : isIncome ? '↑' : '↓')}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-slate-800 truncate">
            {t.description ?? t.category?.name ?? typeLabels[t.type]}
          </p>
          <p className="text-xs text-slate-400 mt-0.5">
            {formatDate(t.transaction_date)} · {t.wallet?.name}
            {isTransfer && t.to_wallet && ` → ${t.to_wallet.name}`}
          </p>
        </div>

        {/* Amount + badge */}
        <div className="text-right flex-shrink-0">
          <p
            className={clsx(
              'text-sm font-bold',
              isIncome ? 'text-emerald-600' : isTransfer ? 'text-blue-500' : 'text-red-500'
            )}
          >
            {isIncome ? '+' : isTransfer ? '' : '-'}
            {formatCurrency(t.amount, currency)}
          </p>
          <Badge variant={t.type} className="mt-0.5">
            {typeLabels[t.type]}
          </Badge>
        </div>

        {/* Delete */}
        <button
          onClick={() => setShowConfirm(true)}
          className="p-1.5 text-slate-300 hover:text-red-400 transition-colors rounded-lg hover:bg-red-50 flex-shrink-0"
          aria-label={`Hapus transaksi ${t.description ?? ''}`}
        >
          <Trash2 size={14} />
        </button>
      </div>

      <ConfirmDialog
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleDelete}
        title="Hapus Transaksi"
        message={`Yakin ingin menghapus transaksi "${t.description ?? typeLabels[t.type]}" sebesar ${formatCurrency(t.amount, currency)}? Saldo dompet akan dikembalikan.`}
        confirmLabel="Ya, Hapus"
        isLoading={isDeleting}
      />
    </>
  );
}
