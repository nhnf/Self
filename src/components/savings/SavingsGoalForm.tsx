import { useState } from 'react';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useSavingsStore } from '@/stores/savingsStore';

interface SavingsGoalFormProps {
  onSuccess: () => void;
}

/**
 * Form for creating a new savings goal with title, target amount, and optional deadline.
 */
export function SavingsGoalForm({ onSuccess }: SavingsGoalFormProps) {
  const { createGoal, isLoading } = useSavingsStore();
  const [title, setTitle] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!title.trim()) return setError('Nama target wajib diisi');
    const amount = parseFloat(targetAmount);
    if (!amount || amount <= 0) return setError('Nominal target harus lebih dari 0');

    try {
      await createGoal({
        title: title.trim(),
        target_amount: amount,
        ...(targetDate && { target_date: targetDate }),
      });
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      <Input
        label="Nama Target"
        placeholder="Contoh: Dana Darurat, Beli Laptop"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        required
        maxLength={100}
      />
      <Input
        label="Nominal Target"
        type="number"
        placeholder="0"
        value={targetAmount}
        onChange={(e) => setTargetAmount(e.target.value)}
        min="0"
        step="10000"
        required
      />
      <Input
        label="Batas Waktu (Opsional)"
        type="date"
        value={targetDate}
        onChange={(e) => setTargetDate(e.target.value)}
      />
      {error && <p className="text-sm text-red-500" role="alert">{error}</p>}
      <Button type="submit" isLoading={isLoading} className="w-full">
        Buat Target Tabungan
      </Button>
    </form>
  );
}
