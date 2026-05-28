import { useState } from 'react';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { useBudgetStore } from '@/stores/budgetStore';
import { useCategoryStore } from '@/stores/categoryStore';
import { getCurrentMonthYear } from '@/lib/formatters';

interface BudgetFormProps {
  onSuccess: () => void;
}

const MONTHS = [
  { value: '1', label: 'Januari' }, { value: '2', label: 'Februari' },
  { value: '3', label: 'Maret' }, { value: '4', label: 'April' },
  { value: '5', label: 'Mei' }, { value: '6', label: 'Juni' },
  { value: '7', label: 'Juli' }, { value: '8', label: 'Agustus' },
  { value: '9', label: 'September' }, { value: '10', label: 'Oktober' },
  { value: '11', label: 'November' }, { value: '12', label: 'Desember' },
];

/**
 * Form for setting a monthly budget limit for a specific expense category.
 */
export function BudgetForm({ onSuccess }: BudgetFormProps) {
  const { createBudget, isLoading } = useBudgetStore();
  const { categories } = useCategoryStore();
  const { month: currentMonth, year: currentYear } = getCurrentMonthYear();

  const [categoryId, setCategoryId] = useState('');
  const [amountLimit, setAmountLimit] = useState('');
  const [month, setMonth] = useState(String(currentMonth));
  const [year, setYear] = useState(String(currentYear));
  const [error, setError] = useState('');

  const expenseCategories = categories
    .filter((c) => c.type === 'expense')
    .map((c) => ({ value: c.id, label: c.name }));

  const yearOptions = [currentYear - 1, currentYear, currentYear + 1].map((y) => ({
    value: String(y),
    label: String(y),
  }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!categoryId) return setError('Pilih kategori terlebih dahulu');
    const limit = parseFloat(amountLimit);
    if (!limit || limit <= 0) return setError('Batas anggaran harus lebih dari 0');

    try {
      await createBudget({
        category_id: categoryId,
        amount_limit: limit,
        month: parseInt(month),
        year: parseInt(year),
      });
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      <Select
        label="Kategori Pengeluaran"
        options={expenseCategories}
        placeholder="Pilih kategori"
        value={categoryId}
        onChange={(e) => setCategoryId(e.target.value)}
        required
      />
      <Input
        label="Batas Anggaran"
        type="number"
        placeholder="0"
        value={amountLimit}
        onChange={(e) => setAmountLimit(e.target.value)}
        min="0"
        step="10000"
        required
      />
      <div className="grid grid-cols-2 gap-3">
        <Select
          label="Bulan"
          options={MONTHS}
          value={month}
          onChange={(e) => setMonth(e.target.value)}
        />
        <Select
          label="Tahun"
          options={yearOptions}
          value={year}
          onChange={(e) => setYear(e.target.value)}
        />
      </div>
      {error && <p className="text-sm text-red-500" role="alert">{error}</p>}
      <Button type="submit" isLoading={isLoading} className="w-full">
        Simpan Anggaran
      </Button>
    </form>
  );
}
