import { useState } from 'react';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { useWalletStore } from '@/stores/walletStore';
import type { WalletType } from '@/types';

interface WalletFormProps {
  onSuccess: () => void;
}

const walletTypeOptions = [
  { value: 'cash', label: 'Tunai (Cash)' },
  { value: 'bank', label: 'Rekening Bank' },
  { value: 'e-wallet', label: 'E-Wallet' },
];

/**
 * Form for creating a new wallet with name, type, and initial balance.
 */
export function WalletForm({ onSuccess }: WalletFormProps) {
  const { createWallet, isLoading } = useWalletStore();
  const [name, setName] = useState('');
  const [type, setType] = useState<WalletType>('cash');
  const [balance, setBalance] = useState('0');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) return setError('Nama dompet wajib diisi');
    const parsedBalance = parseFloat(balance) || 0;

    try {
      await createWallet({ name: name.trim(), type, balance: parsedBalance });
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      <Input
        label="Nama Dompet"
        placeholder="Contoh: Dompet Tunai, BCA Tabungan"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
        maxLength={50}
      />
      <Select
        label="Jenis Dompet"
        options={walletTypeOptions}
        value={type}
        onChange={(e) => setType(e.target.value as WalletType)}
      />
      <Input
        label="Saldo Awal"
        type="number"
        placeholder="0"
        value={balance}
        onChange={(e) => setBalance(e.target.value)}
        min="0"
        step="1000"
        hint="Masukkan saldo saat ini di dompet ini"
      />
      {error && <p className="text-sm text-red-500" role="alert">{error}</p>}
      <Button type="submit" isLoading={isLoading} className="w-full">
        Tambah Dompet
      </Button>
    </form>
  );
}
