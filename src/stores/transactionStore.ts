import { create } from 'zustand';
import { supabase } from '@/lib/supabase';
import type { Transaction, CreateTransactionDto, TransactionFilters } from '@/types';
import { handleSupabaseError } from '@/lib/errors';

interface TransactionState {
  transactions: Transaction[];
  isLoading: boolean;
  filters: TransactionFilters;

  fetchTransactions: (filters?: TransactionFilters) => Promise<void>;
  createTransaction: (dto: CreateTransactionDto) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  setFilters: (filters: TransactionFilters) => void;
  getSpentToday: () => number;
  getMonthlyIncome: () => number;
  getMonthlyExpense: () => number;
}

export const useTransactionStore = create<TransactionState>((set, get) => ({
  transactions: [],
  isLoading: false,
  filters: {},

  fetchTransactions: async (filters) => {
    set({ isLoading: true });
    const activeFilters = filters ?? get().filters;

    try {
      let query = supabase
        .from('transactions')
        .select('*, wallet:wallets!wallet_id(id,name,type), to_wallet:wallets!to_wallet_id(id,name,type), category:categories(id,name,icon_name,color_hex)')
        .order('transaction_date', { ascending: false })
        .order('created_at', { ascending: false });

      if (activeFilters.startDate) query = query.gte('transaction_date', activeFilters.startDate);
      if (activeFilters.endDate) query = query.lte('transaction_date', activeFilters.endDate);
      if (activeFilters.walletId) query = query.eq('wallet_id', activeFilters.walletId);
      if (activeFilters.type) query = query.eq('type', activeFilters.type);
      if (activeFilters.search) query = query.ilike('description', `%${activeFilters.search}%`);

      const { data, error } = await query;
      if (error) handleSupabaseError(error);
      set({ transactions: data ?? [], filters: activeFilters });
    } finally {
      set({ isLoading: false });
    }
  },

  createTransaction: async (dto) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Tidak terautentikasi');

    const { error } = await supabase.from('transactions').insert({ ...dto, user_id: user.id });
    if (error) handleSupabaseError(error);

    // Refetch to get updated balances and joined data
    await get().fetchTransactions();
  },

  deleteTransaction: async (id) => {
    // Optimistic removal
    const prev = get().transactions;
    set((s) => ({ transactions: s.transactions.filter((t) => t.id !== id) }));

    const { error } = await supabase.from('transactions').delete().eq('id', id);
    if (error) {
      set({ transactions: prev }); // Rollback
      handleSupabaseError(error);
    }
  },

  setFilters: (filters) => set({ filters }),

  getSpentToday: () => {
    const today = new Date().toISOString().split('T')[0];
    return get().transactions
      .filter((t) => t.type === 'expense' && t.transaction_date === today)
      .reduce((sum, t) => sum + t.amount, 0);
  },

  getMonthlyIncome: () => {
    const now = new Date();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();
    return get().transactions
      .filter((t) => {
        const d = new Date(t.transaction_date);
        return t.type === 'income' && d.getMonth() + 1 === month && d.getFullYear() === year;
      })
      .reduce((sum, t) => sum + t.amount, 0);
  },

  getMonthlyExpense: () => {
    const now = new Date();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();
    return get().transactions
      .filter((t) => {
        const d = new Date(t.transaction_date);
        return t.type === 'expense' && d.getMonth() + 1 === month && d.getFullYear() === year;
      })
      .reduce((sum, t) => sum + t.amount, 0);
  },
}));
