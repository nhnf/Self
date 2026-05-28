import { useEffect, useState } from 'react';
import { Plus, Search, Filter, ArrowLeftRight } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { TransactionItem } from '@/components/transactions/TransactionItem';
import { TransactionForm } from '@/components/transactions/TransactionForm';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { EmptyState } from '@/components/ui/EmptyState';
import { useTransactionStore } from '@/stores/transactionStore';
import { useWalletStore } from '@/stores/walletStore';
import { useCategoryStore } from '@/stores/categoryStore';
import { useAuthStore } from '@/stores/authStore';
import type { TransactionType } from '@/types';

const typeOptions = [
  { value: '', label: 'Semua Tipe' },
  { value: 'income', label: 'Pemasukan' },
  { value: 'expense', label: 'Pengeluaran' },
  { value: 'transfer', label: 'Transfer' },
];

/**
 * Transaction history page with search and filter capabilities.
 */
export function TransactionsPage() {
  const { profile } = useAuthStore();
  const { transactions, fetchTransactions, deleteTransaction, isLoading } = useTransactionStore();
  const { wallets, fetchWallets } = useWalletStore();
  const { fetchCategories } = useCategoryStore();

  const [showModal, setShowModal] = useState(false);
  const [search, setSearch] = useState('');
  const [walletId, setWalletId] = useState('');
  const [type, setType] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const currency = profile?.currency ?? 'IDR';

  useEffect(() => {
    fetchTransactions();
    fetchWallets();
    fetchCategories();
  }, [fetchTransactions, fetchWallets, fetchCategories]);

  const handleSearch = () => {
    fetchTransactions({
      search: search || undefined,
      walletId: walletId || undefined,
      type: (type as TransactionType) || undefined,
    });
  };

  const handleReset = () => {
    setSearch('');
    setWalletId('');
    setType('');
    fetchTransactions({});
  };

  const walletOptions = [
    { value: '', label: 'Semua Dompet' },
    ...wallets.map((w) => ({ value: w.id, label: w.name })),
  ];

  return (
    <AppLayout>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-slate-800">Riwayat Transaksi</h1>
        <Button size="sm" onClick={() => setShowModal(true)} aria-label="Tambah transaksi">
          <Plus size={16} /> Tambah
        </Button>
      </div>

      {/* Search bar */}
      <div className="flex gap-2 mb-3">
        <div className="flex-1 relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true" />
          <input
            type="search"
            placeholder="Cari deskripsi..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            className="w-full pl-9 pr-4 py-2.5 rounded-2xl border border-slate-200 bg-white text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-accent"
            aria-label="Cari transaksi"
          />
        </div>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => setShowFilters(!showFilters)}
          aria-expanded={showFilters}
          aria-label="Toggle filter"
        >
          <Filter size={16} />
        </Button>
      </div>

      {/* Filters */}
      {showFilters && (
        <div className="bg-white rounded-2xl p-4 mb-4 shadow-[0px_4px_16px_rgba(94,106,210,0.06)] flex flex-col gap-3">
          <Select
            label="Dompet"
            options={walletOptions}
            value={walletId}
            onChange={(e) => setWalletId(e.target.value)}
          />
          <Select
            label="Tipe Transaksi"
            options={typeOptions}
            value={type}
            onChange={(e) => setType(e.target.value)}
          />
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={handleReset} className="flex-1">Reset</Button>
            <Button size="sm" onClick={handleSearch} className="flex-1">Terapkan</Button>
          </div>
        </div>
      )}

      {/* Transaction list */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" aria-label="Memuat..." />
        </div>
      ) : transactions.length === 0 ? (
        <EmptyState
          icon={<ArrowLeftRight size={24} />}
          title="Belum ada transaksi"
          description="Mulai catat pemasukan atau pengeluaranmu"
          action={
            <Button size="sm" onClick={() => setShowModal(true)}>
              <Plus size={14} /> Tambah Transaksi
            </Button>
          }
        />
      ) : (
        <div className="bg-white rounded-3xl px-4 shadow-[0px_10px_30px_rgba(94,106,210,0.04)]">
          {transactions.map((t) => (
            <TransactionItem key={t.id} transaction={t} onDelete={deleteTransaction} currency={currency} />
          ))}
        </div>
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Catat Transaksi">
        <TransactionForm onSuccess={() => { setShowModal(false); fetchTransactions(); }} />
      </Modal>
    </AppLayout>
  );
}
