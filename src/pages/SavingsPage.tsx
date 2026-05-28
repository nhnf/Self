import { useEffect, useState } from 'react';
import { Plus, PiggyBank } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { SavingsGoalCard } from '@/components/savings/SavingsGoalCard';
import { SavingsGoalForm } from '@/components/savings/SavingsGoalForm';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { EmptyState } from '@/components/ui/EmptyState';
import { useSavingsStore } from '@/stores/savingsStore';
import { useAuthStore } from '@/stores/authStore';
import { formatCurrency } from '@/lib/formatters';

/**
 * Savings goals page — create, track, and manage financial targets.
 */
export function SavingsPage() {
  const { profile } = useAuthStore();
  const { goals, fetchGoals, allocateFunds, withdrawFunds, deleteGoal, getTotalAllocated, isLoading } = useSavingsStore();

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [allocateModal, setAllocateModal] = useState<{ goalId: string; mode: 'allocate' | 'withdraw' } | null>(null);
  const [fundAmount, setFundAmount] = useState('');
  const [fundError, setFundError] = useState('');

  const currency = profile?.currency ?? 'IDR';

  useEffect(() => {
    fetchGoals();
  }, [fetchGoals]);

  const handleFundAction = async () => {
    if (!allocateModal) return;
    setFundError('');
    const amount = parseFloat(fundAmount);
    if (!amount || amount <= 0) return setFundError('Nominal harus lebih dari 0');

    try {
      if (allocateModal.mode === 'allocate') {
        await allocateFunds(allocateModal.goalId, amount);
      } else {
        await withdrawFunds(allocateModal.goalId, amount);
      }
      setAllocateModal(null);
      setFundAmount('');
    } catch (err) {
      setFundError(err instanceof Error ? err.message : 'Terjadi kesalahan');
    }
  };

  const totalAllocated = getTotalAllocated();

  return (
    <AppLayout>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-slate-800">Target Tabungan</h1>
        <Button size="sm" onClick={() => setShowCreateModal(true)} aria-label="Buat target tabungan baru">
          <Plus size={16} /> Buat Target
        </Button>
      </div>

      {/* Summary */}
      {goals.length > 0 && (
        <div className="bg-accent rounded-3xl p-5 mb-6 text-white shadow-accent-glow">
          <p className="text-sm opacity-80">Total Dana Dialokasikan</p>
          <p className="text-2xl font-bold mt-1">{formatCurrency(totalAllocated, currency)}</p>
          <p className="text-xs opacity-70 mt-1">{goals.length} target aktif</p>
        </div>
      )}

      {/* Goals list */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" aria-label="Memuat..." />
        </div>
      ) : goals.length === 0 ? (
        <EmptyState
          icon={<PiggyBank size={24} />}
          title="Belum ada target tabungan"
          description="Buat target untuk mulai menabung secara terencana"
          action={
            <Button size="sm" onClick={() => setShowCreateModal(true)}>
              <Plus size={14} /> Buat Target
            </Button>
          }
        />
      ) : (
        <div className="flex flex-col gap-4">
          {goals.map((goal) => (
            <SavingsGoalCard
              key={goal.id}
              goal={goal}
              onAllocate={(id) => { setAllocateModal({ goalId: id, mode: 'allocate' }); setFundAmount(''); }}
              onWithdraw={(id) => { setAllocateModal({ goalId: id, mode: 'withdraw' }); setFundAmount(''); }}
              onDelete={deleteGoal}
              currency={currency}
            />
          ))}
        </div>
      )}

      {/* Create modal */}
      <Modal isOpen={showCreateModal} onClose={() => setShowCreateModal(false)} title="Buat Target Tabungan">
        <SavingsGoalForm onSuccess={() => setShowCreateModal(false)} />
      </Modal>

      {/* Fund action modal */}
      <Modal
        isOpen={!!allocateModal}
        onClose={() => setAllocateModal(null)}
        title={allocateModal?.mode === 'allocate' ? 'Setor Dana' : 'Tarik Dana'}
        size="sm"
      >
        <div className="flex flex-col gap-4">
          <Input
            label="Nominal"
            type="number"
            placeholder="0"
            value={fundAmount}
            onChange={(e) => setFundAmount(e.target.value)}
            min="0"
            step="10000"
            autoFocus
          />
          {fundError && <p className="text-sm text-red-500" role="alert">{fundError}</p>}
          <Button onClick={handleFundAction} className="w-full">
            {allocateModal?.mode === 'allocate' ? 'Setor Dana' : 'Tarik Dana'}
          </Button>
        </div>
      </Modal>
    </AppLayout>
  );
}
