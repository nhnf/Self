import { useEffect, useState } from 'react';
import { Plus, Wallet, Archive } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { WalletCard } from '@/components/dashboard/WalletCard';
import { WalletForm } from '@/components/wallets/WalletForm';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { useWalletStore } from '@/stores/walletStore';
import { useAuthStore } from '@/stores/authStore';
import { formatCurrency } from '@/lib/formatters';
import { supabase } from '@/lib/supabase';
import type { Wallet as WalletType } from '@/types';

/**
 * Dedicated wallets management page with archived wallets view.
 */
export function WalletsPage() {
  const { profile } = useAuthStore();
  const { wallets, fetchWallets, archiveWallet, getTotalBalance, isLoading } = useWalletStore();
  const [showModal, setShowModal] = useState(false);
  const [archivedWallets, setArchivedWallets] = useState<WalletType[]>([]);
  const [showArchived, setShowArchived] = useState(false);

  const currency = profile?.currency ?? 'IDR';

  useEffect(() => {
    fetchWallets();
  }, [fetchWallets]);

  const loadArchivedWallets = async () => {
    const { data } = await supabase.from('wallets').select('*').eq('is_archived', true).order('created_at', { ascending: false });
    setArchivedWallets(data ?? []);
    setShowArchived(true);
  };

  const handleUnarchive = async (id: string) => {
    await supabase.from('wallets').update({ is_archived: false }).eq('id', id);
    setArchivedWallets((prev) => prev.filter((w) => w.id !== id));
    await fetchWallets();
  };

  return (
    <AppLayout>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-slate-800">Dompet Saya</h1>
        <Button size="sm" onClick={() => setShowModal(true)} aria-label="Tambah dompet baru">
          <Plus size={16} /> Tambah
        </Button>
      </div>

      {/* Total balance summary */}
      {wallets.length > 0 && (
        <div className="bg-accent rounded-3xl p-5 mb-6 text-white shadow-accent-glow">
          <p className="text-sm opacity-80">Total Saldo Semua Dompet</p>
          <p className="text-2xl font-bold mt-1">{formatCurrency(getTotalBalance(), currency)}</p>
          <p className="text-xs opacity-70 mt-1">{wallets.length} dompet aktif</p>
        </div>
      )}

      {/* Active wallets */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" aria-label="Memuat..." />
        </div>
      ) : wallets.length === 0 ? (
        <EmptyState
          icon={<Wallet size={24} />}
          title="Belum ada dompet"
          description="Tambahkan dompet pertamamu untuk mulai mencatat keuangan"
          action={
            <Button size="sm" onClick={() => setShowModal(true)}>
              <Plus size={14} /> Tambah Dompet
            </Button>
          }
        />
      ) : (
        <div className="flex flex-col gap-3 mb-6">
          {wallets.map((w) => (
            <WalletCard key={w.id} wallet={w} onArchive={archiveWallet} currency={currency} />
          ))}
        </div>
      )}

      {/* Archived wallets section */}
      <div>
        <button
          onClick={showArchived ? () => setShowArchived(false) : loadArchivedWallets}
          className="flex items-center gap-2 text-sm text-slate-400 hover:text-slate-600 transition-colors"
        >
          <Archive size={14} />
          {showArchived ? 'Sembunyikan' : 'Lihat'} dompet diarsip
        </button>

        {showArchived && archivedWallets.length > 0 && (
          <div className="mt-3 flex flex-col gap-3">
            {archivedWallets.map((w) => (
              <Card key={w.id} padding="md" className="flex items-center gap-3 opacity-60">
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-700">{w.name}</p>
                  <p className="text-xs text-slate-400">{w.type} · {formatCurrency(w.balance, currency)}</p>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => handleUnarchive(w.id)}
                  aria-label={`Pulihkan dompet ${w.name}`}
                >
                  Pulihkan
                </Button>
              </Card>
            ))}
          </div>
        )}

        {showArchived && archivedWallets.length === 0 && (
          <p className="text-sm text-slate-400 mt-2">Tidak ada dompet yang diarsip</p>
        )}
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Tambah Dompet">
        <WalletForm onSuccess={() => { setShowModal(false); fetchWallets(); }} />
      </Modal>
    </AppLayout>
  );
}
