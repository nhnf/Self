import { useState } from 'react';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { useWalletStore } from '@/stores/walletStore';
import { useCategoryStore } from '@/stores/categoryStore';
import { useTransactionStore } from '@/stores/transactionStore';
import { getTodayISO } from '@/lib/formatters';
import type { TransactionType, CreateTransactionDto } from '@/types';

interface TransactionFormProps {
  onSuccess: () => void;
}

/**
 * Form for creating a new income, expense, or transfer transaction.
 */
export function TransactionForm({ onSuccess }: TransactionFormProps) {
  const { wallets } = useWalletStore();
  const { categories } = useCategoryStore();
  const { createTransaction, isLoading } = useTransactionStore();

  const [type, setType] = useState<TransactionType>('expense');
  const [amount, setAmount] = useState('');
  const [walletId, setWalletId] = useState('');
  const [toWalletId, setToWalletId] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(getTodayISO());
  const [error, setError] = useState('');

  const filteredCategories = categories.filter((c) => c.type === type || type === 'transfer');

  const walletOptions = wallets.map((w) => ({ value: w.id, label: `${w.name} (${w.type})` }));
  const categoryOptions = filteredCategories.map((c) => ({ value: c.id, label: c.name }));
  const toWalletOptions = wallets.filter((w) => w.id !== walletId).map((w) => ({ value: w.id, label: w.name }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const parsedAmount = parseFloat(amount.replace(/[^0-9.]/g, ''));
    if (!parsedAmount || parsedAmount <= 0) return setError('Nominal harus lebih dari 0');
    if (!walletId) return setError('Pilih dompet terlebih dahulu');
    if (type === 'transfer' && !toWalletId) return setError('Pilih dompet tujuan');

    const dto: CreateTransactionDto = {
      type,
      amount: parsedAmount,
      wallet_id: walletId,
      transaction_date: date,
      ...(type === 'transfer' && { to_wallet_id: toWalletId }),
      ...(categoryId && { category_id: categoryId }),
      ...(description && { description }),
    };

    try {
      await createTransaction(dto);
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      {/* Type selector */}
      <div className="flex gap-2 p-1 bg-slate-100 rounded-2xl">
        {(['expense', 'income', 'transfer'] as TransactionType[]).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setType(t)}
            className={`flex-1 py-2 text-sm font-medium rounded-xl transition-all capitalize ${
              type === t ? 'bg-white text-accent shadow-sm' : 'text-slate-500'
            }`}
          >
            {t === 'expense' ? 'Pengeluaran' : t === 'income' ? 'Pemasukan' : 'Transfer'}
          </button>
        ))}
      </div>

      <Input
        label="Nominal"
        type="number"
        placeholder="0"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        min="0"
        step="1000"
        required
      />

      <Select
        label="Dompet"
        options={walletOptions}
        placeholder="Pilih dompet"
        value={walletId}
        onChange={(e) => setWalletId(e.target.value)}
        required
      />

      {type === 'transfer' && (
        <Select
          label="Dompet Tujuan"
          options={toWalletOptions}
          placeholder="Pilih dompet tujuan"
          value={toWalletId}
          onChange={(e) => setToWalletId(e.target.value)}
          required
        />
      )}

      {type !== 'transfer' && (
        <Select
          label="Kategori"
          options={categoryOptions}
          placeholder="Pilih kategori (opsional)"
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
        />
      )}

      <Input
        label="Tanggal"
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
        required
      />

      <Input
        label="Catatan"
        type="text"
        placeholder="Deskripsi singkat (opsional)"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        maxLength={200}
      />

      {error && <p className="text-sm text-red-500 text-center" role="alert">{error}</p>}

      <Button type="submit" isLoading={isLoading} className="w-full mt-1">
        Simpan Transaksi
      </Button>
    </form>
  );
}
