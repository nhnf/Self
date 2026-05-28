import { create } from 'zustand';
import { supabase } from '@/lib/supabase';
import type { Budget, CreateBudgetDto } from '@/types';
import { handleSupabaseError } from '@/lib/errors';
import { getCurrentMonthYear } from '@/lib/formatters';

interface BudgetState {
  budgets: Budget[];
  isLoading: boolean;

  fetchBudgets: (month?: number, year?: number) => Promise<void>;
  createBudget: (dto: CreateBudgetDto) => Promise<void>;
  deleteBudget: (id: string) => Promise<void>;
  getBudgetStatus: (budget: Budget) => 'normal' | 'warning' | 'overbudget';
}

export const useBudgetStore = create<BudgetState>((set, get) => ({
  budgets: [],
  isLoading: false,

  fetchBudgets: async (month, year) => {
    set({ isLoading: true });
    const { month: currentMonth, year: currentYear } = getCurrentMonthYear();
    const targetMonth = month ?? currentMonth;
    const targetYear = year ?? currentYear;

    try {
      // Fetch budgets with category info
      const { data: budgets, error } = await supabase
        .from('budgets')
        .select('*, category:categories(id,name,icon_name,color_hex)')
        .eq('month', targetMonth)
        .eq('year', targetYear);
      if (error) handleSupabaseError(error);

      // Fetch spending per category for this month
      const { data: transactions, error: txError } = await supabase
        .from('transactions')
        .select('category_id, amount')
        .eq('type', 'expense')
        .gte('transaction_date', `${targetYear}-${String(targetMonth).padStart(2, '0')}-01`)
        .lte('transaction_date', `${targetYear}-${String(targetMonth).padStart(2, '0')}-31`);
      if (txError) handleSupabaseError(txError);

      // Calculate spent per category
      const spentMap: Record<string, number> = {};
      (transactions ?? []).forEach((t) => {
        if (t.category_id) {
          spentMap[t.category_id] = (spentMap[t.category_id] ?? 0) + t.amount;
        }
      });

      const enriched = (budgets ?? []).map((b) => ({
        ...b,
        spent: spentMap[b.category_id] ?? 0,
      }));

      set({ budgets: enriched });
    } finally {
      set({ isLoading: false });
    }
  },

  createBudget: async (dto) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Tidak terautentikasi');

    const { data, error } = await supabase
      .from('budgets')
      .insert({ ...dto, user_id: user.id })
      .select('*, category:categories(id,name,icon_name,color_hex)')
      .single();
    if (error) handleSupabaseError(error);
    set((s) => ({ budgets: [...s.budgets, { ...data, spent: 0 }] }));
  },

  deleteBudget: async (id) => {
    set((s) => ({ budgets: s.budgets.filter((b) => b.id !== id) }));
    const { error } = await supabase.from('budgets').delete().eq('id', id);
    if (error) {
      await get().fetchBudgets();
      handleSupabaseError(error);
    }
  },

  getBudgetStatus: (budget) => {
    const spent = budget.spent ?? 0;
    const ratio = spent / budget.amount_limit;
    if (ratio >= 1) return 'overbudget';
    if (ratio >= 0.75) return 'warning';
    return 'normal';
  },
}));
