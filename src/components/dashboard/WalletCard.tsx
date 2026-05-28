import { useState } from 'react';
import { Archive, Banknote, CreditCard, Wallet } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { formatCurrency } from '@/lib/formatters';
import type { Wallet as WalletType } from '@/types';
import { clsx } from 'clsx';

interface WalletCardProps {
  wallet: WalletType;
  onArchive: (id: string) => Promise<void>;
  currency?: string;
}

const walletIcons = {
  cash: Banknote,
  bank: CreditCard,
  'e-wallet': Wallet,
};

const walletColors = {
  cash: 'bg-emerald-50 text-emerald-600',
  bank: 'bg-blue-50 text-blue-600',
  'e-wallet': 'bg-purple-50 text-purple-600',
};

/**
 * Individual wallet display card with balance and archive action with confirmation.
 */
export function WalletCard({ wallet, onArchive, currency = 'IDR' }: WalletCardProps) {
  const [showConfirm, setShowConfirm] = useState(false);
  const [isArchiving, setIsArchiving] = useState(false);
  const Icon = walletIcons[wallet.type];

  const handleArchive = async () => {
    setIsArchiving(true);
    try {
      await onArchive(wallet.id);
    } finally {
      setIsArchiving(false);
      setShowConfirm(false);
    }
  };

  return (
    <>
      <Card padding="md" className="flex items-center gap-4">
        <div
          className={clsx(
            'w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0',
            walletColors[wallet.type]
          )}
        >
          <Icon size={20} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-slate-800 truncate">{wallet.name}</p>
          <p className="text-xs text-slate-400 capitalize">{wallet.type}</p>
        </div>
        <div className="text-right flex-shrink-0">
          <p className="font-bold text-slate-800">{formatCurrency(wallet.balance, currency)}</p>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowConfirm(true)}
            className="text-xs text-slate-400 hover:text-red-500 mt-0.5 h-auto py-0.5"
            aria-label={`Arsip dompet ${wallet.name}`}
          >
            <Archive size={12} />
            Arsip
          </Button>
        </div>
      </Card>

      <ConfirmDialog
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleArchive}
        title="Arsip Dompet"
        message={`Yakin ingin mengarsip dompet "${wallet.name}"? Riwayat transaksi tetap tersimpan.`}
        confirmLabel="Ya, Arsip"
        isLoading={isArchiving}
      />
    </>
  );
}
