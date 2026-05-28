import { useEffect, useState, useCallback } from 'react';
import { Plus, Wallet, TrendingUp, TrendingDown, ShoppingBag, Settings } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { BalanceCircle } from '@/components/dashboard/BalanceCircle';
import { WalletCard } from '@/components/dashboard/WalletCard';
import { SpendingChart } from '@/components/dashboard/SpendingChart';
import { TrendChart } from '@/components/dashboard/TrendChart';
import { TransactionItem } from '@/components/transactions/TransactionItem';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { WalletForm } from '@/components/wallets/WalletForm';
import { TransactionForm } from '@/components/transactions/TransactionForm';
import { useAuthStore } from '@/stores/authStore';
import { useWalletStore } from '@/stores/walletStore';
import { useTransactionStore } from '@/stores/transactionStore';
import { useCategoryStore } from '@/stores/categoryStore';
import { useSavingsStore } from '@/stores/savingsStore';
import { formatCurrency } from '@/lib/formatters';

/**
 * Main dashboard page — hero balance circle + metric cards + wallets + charts.
 */
export function DashboardPage() {
  const { profile } = useAuthStore();
  const { wallets, fetchWallets, archiveWallet, getTotalBalance, subscribeToWallets } = useWalletStore();
  const { transactions, fetchTransactions, deleteTransaction, getSpentToday, getMonthlyIncome, getMonthlyExpense } =
    useTransactionStore();
  const { categories, fetchCategories } = useCategoryStore();
  const { getTotalAllocated, fetchGoals } = useSavingsStore();

  const [showWalletModal, setShowWalletModal] = useState(false);
  const [showTransactionModal, setShowTransactionModal] = useState(false);

  const currency = profile?.currency ?? 'IDR';

  const loadData = useCallback(async () => {
    await Promise.all([fetchWallets(), fetchTransactions(), fetchCategories(), fetchGoals()]);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    loadData();
    const unsubscribe = subscribeToWallets();
    return unsubscribe;
  }, [loadData, subscribeToWallets]);

  const netBalance = getTotalBalance() - getTotalAllocated();
  const monthlyIncome = getMonthlyIncome();
  const monthlyExpense = getMonthlyExpense();
  const recentTransactions = transactions.slice(0, 5);

  return (
    <AppLayout>
      {/* ── Header ── */}
      <div className="flex items-center justify-between mb-2">
        <div>
          <p className="text-slate-400 text-xs">Selamat datang,</p>
          <h1 className="text-lg font-bold text-slate-800">{profile?.username ?? 'Pengguna'} 👋</h1>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/profile"
            className="p-2 rounded-2xl text-slate-400 hover:text-slate-600 hover:bg-white transition-colors"
            aria-label="Pengaturan profil"
          >
            <Settings size={18} />
          </Link>
        </div>
      </div>

      {/* ── Balance Circle ── */}
      <BalanceCircle
        netBalance={netBalance}
        totalIncome={monthlyIncome}
        totalExpense={monthlyExpense}
        currency={currency}
        onAddTransaction={() => setShowTransactionModal(true)}
      />

      {/* ── Metric Cards 2×2 ── */}
      <div className="bg-white rounded-3xl p-4 shadow-[0px_10px_30px_rgba(94,106,210,0.06)] mb-6">
        <div className="grid grid-cols-2 gap-px bg-slate-100 rounded-2xl overflow-hidden">
          {/* Spent Today */}
          <div className="bg-white p-4 rounded-tl-2xl">
            <div className="w-8 h-8 rounded-xl bg-red-50 flex items-center justify-center mb-2">
              <ShoppingBag size={16} className="text-red-500" />
            </div>
            <p className="text-xs text-slate-400 mb-0.5">Spent today</p>
            <p className="text-sm font-bold text-slate-800">{formatCurrency(getSpentToday(), currency)}</p>
          </div>

          {/* Balance */}
          <div className="bg-white p-4 rounded-tr-2xl">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 flex items-center justify-center mb-2">
              <Wallet size={16} className="text-accent" />
            </div>
            <p className="text-xs text-slate-400 mb-0.5">Balance</p>
            <p className="text-sm font-bold text-slate-800">{formatCurrency(getTotalBalance(), currency)}</p>
          </div>

          {/* Income */}
          <div className="bg-white p-4 rounded-bl-2xl">
            <div className="w-8 h-8 rounded-xl bg-emerald-50 flex items-center justify-center mb-2">
              <TrendingUp size={16} className="text-emerald-500" />
            </div>
            <p className="text-xs text-slate-400 mb-0.5">Income</p>
            <p className="text-sm font-bold text-slate-800">{formatCurrency(monthlyIncome, currency)}</p>
          </div>

          {/* Expense */}
          <div className="bg-white p-4 rounded-br-2xl">
            <div className="w-8 h-8 rounded-xl bg-red-50 flex items-center justify-center mb-2">
              <TrendingDown size={16} className="text-red-500" />
            </div>
            <p className="text-xs text-slate-400 mb-0.5">Expense</p>
            <p className="text-sm font-bold text-slate-800">{formatCurrency(monthlyExpense, currency)}</p>
          </div>
        </div>
      </div>

      {/* ── Wallets ── */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-slate-700">Dompet Saya</h2>
          <Button variant="ghost" size="sm" onClick={() => setShowWalletModal(true)}>
            <Plus size={14} /> Tambah
          </Button>
        </div>
        {wallets.length === 0 ? (
          <EmptyState
            icon={<Wallet size={24} />}
            title="Belum ada dompet"
            description="Tambahkan dompet pertamamu"
            action={
              <Button size="sm" onClick={() => setShowWalletModal(true)}>
                <Plus size={14} /> Tambah Dompet
              </Button>
            }
          />
        ) : (
          <div className="flex flex-col gap-3">
            {wallets.map((w) => (
              <WalletCard key={w.id} wallet={w} onArchive={archiveWallet} currency={currency} />
            ))}
          </div>
        )}
      </div>

      {/* ── Charts ── */}
      {transactions.length > 0 && (
        <div className="flex flex-col gap-4 mb-6">
          <SpendingChart transactions={transactions} categories={categories} currency={currency} />
          <TrendChart transactions={transactions} currency={currency} />
        </div>
      )}

      {/* ── Recent Transactions ── */}
      <div>
        <h2 className="text-sm font-semibold text-slate-700 mb-3">Transaksi Terbaru</h2>
        {recentTransactions.length === 0 ? (
          <EmptyState
            icon={<TrendingUp size={24} />}
            title="Belum ada transaksi"
            description="Mulai catat pemasukan atau pengeluaranmu"
          />
        ) : (
          <div className="bg-white rounded-3xl px-4 shadow-[0px_10px_30px_rgba(94,106,210,0.04)]">
            {recentTransactions.map((t) => (
              <TransactionItem key={t.id} transaction={t} onDelete={deleteTransaction} currency={currency} />
            ))}
          </div>
        )}
      </div>

      {/* ── Modals ── */}
      <Modal isOpen={showWalletModal} onClose={() => setShowWalletModal(false)} title="Tambah Dompet">
        <WalletForm onSuccess={() => setShowWalletModal(false)} />
      </Modal>

      <Modal isOpen={showTransactionModal} onClose={() => setShowTransactionModal(false)} title="Catat Transaksi">
        <TransactionForm onSuccess={() => setShowTransactionModal(false)} />
      </Modal>
    </AppLayout>
  );
}
