import { useEffect, useState } from 'react';
import { Plus, Target } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { BudgetCard } from '@/components/budgets/BudgetCard';
import { BudgetForm } from '@/components/budgets/BudgetForm';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { useBudgetStore } from '@/stores/budgetStore';
import { useCategoryStore } from '@/stores/categoryStore';
import { useAuthStore } from '@/stores/authStore';
import { getCurrentMonthYear } from '@/lib/formatters';

const MONTH_NAMES = [
  '', 'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

/**
 * Monthly budget management page with per-category spending limits.
 */
export function BudgetsPage() {
  const { profile } = useAuthStore();
  const { budgets, fetchBudgets, deleteBudget, getBudgetStatus, isLoading } = useBudgetStore();
  const { fetchCategories } = useCategoryStore();

  const [showModal, setShowModal] = useState(false);
  const { month, year } = getCurrentMonthYear();

  const currency = profile?.currency ?? 'IDR';

  useEffect(() => {
    fetchBudgets(month, year);
    fetchCategories();
  }, [fetchBudgets, fetchCategories, month, year]);

  const overbudgetCount = budgets.filter((b) => getBudgetStatus(b) === 'overbudget').length;
  const warningCount = budgets.filter((b) => getBudgetStatus(b) === 'warning').length;

  return (
    <AppLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Anggaran Bulanan</h1>
          <p className="text-sm text-slate-400">{MONTH_NAMES[month]} {year}</p>
        </div>
        <Button size="sm" onClick={() => setShowModal(true)} aria-label="Tambah anggaran baru">
          <Plus size={16} /> Tambah
        </Button>
      </div>

      {/* Alert summary */}
      {(overbudgetCount > 0 || warningCount > 0) && (
        <div className="bg-red-50 border border-red-100 rounded-2xl p-4 mb-5">
          {overbudgetCount > 0 && (
            <p className="text-sm text-red-600 font-medium">
              ⚠️ {overbudgetCount} kategori melebihi batas anggaran
            </p>
          )}
          {warningCount > 0 && (
            <p className="text-sm text-yellow-600 font-medium mt-1">
              🔔 {warningCount} kategori hampir mencapai batas
            </p>
          )}
        </div>
      )}

      {/* Budget list */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" aria-label="Memuat..." />
        </div>
      ) : budgets.length === 0 ? (
        <EmptyState
          icon={<Target size={24} />}
          title="Belum ada anggaran"
          description="Tetapkan batas pengeluaran per kategori untuk bulan ini"
          action={
            <Button size="sm" onClick={() => setShowModal(true)}>
              <Plus size={14} /> Tambah Anggaran
            </Button>
          }
        />
      ) : (
        <div className="flex flex-col gap-4">
          {budgets.map((budget) => (
            <BudgetCard
              key={budget.id}
              budget={budget}
              onDelete={deleteBudget}
              currency={currency}
              status={getBudgetStatus(budget)}
            />
          ))}
        </div>
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Tambah Anggaran">
        <BudgetForm onSuccess={() => { setShowModal(false); fetchBudgets(month, year); }} />
      </Modal>
    </AppLayout>
  );
}
