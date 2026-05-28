import { create } from 'zustand';
import { supabase } from '@/lib/supabase';
import type { SavingsGoal, CreateSavingsGoalDto } from '@/types';
import { handleSupabaseError } from '@/lib/errors';

interface SavingsState {
  goals: SavingsGoal[];
  isLoading: boolean;

  fetchGoals: () => Promise<void>;
  createGoal: (dto: CreateSavingsGoalDto) => Promise<void>;
  allocateFunds: (goalId: string, amount: number) => Promise<void>;
  withdrawFunds: (goalId: string, amount: number) => Promise<void>;
  deleteGoal: (id: string) => Promise<void>;
  getTotalAllocated: () => number;
}

export const useSavingsStore = create<SavingsState>((set, get) => ({
  goals: [],
  isLoading: false,

  fetchGoals: async () => {
    set({ isLoading: true });
    try {
      const { data, error } = await supabase
        .from('savings')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) handleSupabaseError(error);
      set({ goals: data ?? [] });
    } finally {
      set({ isLoading: false });
    }
  },

  createGoal: async (dto) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Tidak terautentikasi');

    const { data, error } = await supabase
      .from('savings')
      .insert({ ...dto, user_id: user.id, current_amount: 0 })
      .select()
      .single();
    if (error) handleSupabaseError(error);
    set((s) => ({ goals: [data, ...s.goals] }));
  },

  allocateFunds: async (goalId, amount) => {
    const goal = get().goals.find((g) => g.id === goalId);
    if (!goal) throw new Error('Target tabungan tidak ditemukan');

    const newAmount = goal.current_amount + amount;
    // Optimistic update
    set((s) => ({
      goals: s.goals.map((g) => (g.id === goalId ? { ...g, current_amount: newAmount } : g)),
    }));

    const { error } = await supabase
      .from('savings')
      .update({ current_amount: newAmount })
      .eq('id', goalId);

    if (error) {
      // Rollback
      set((s) => ({
        goals: s.goals.map((g) => (g.id === goalId ? { ...g, current_amount: goal.current_amount } : g)),
      }));
      handleSupabaseError(error);
    }
  },

  withdrawFunds: async (goalId, amount) => {
    const goal = get().goals.find((g) => g.id === goalId);
    if (!goal) throw new Error('Target tabungan tidak ditemukan');

    const newAmount = Math.max(0, goal.current_amount - amount);
    set((s) => ({
      goals: s.goals.map((g) => (g.id === goalId ? { ...g, current_amount: newAmount } : g)),
    }));

    const { error } = await supabase
      .from('savings')
      .update({ current_amount: newAmount })
      .eq('id', goalId);

    if (error) {
      set((s) => ({
        goals: s.goals.map((g) => (g.id === goalId ? { ...g, current_amount: goal.current_amount } : g)),
      }));
      handleSupabaseError(error);
    }
  },

  deleteGoal: async (id) => {
    set((s) => ({ goals: s.goals.filter((g) => g.id !== id) }));
    const { error } = await supabase.from('savings').delete().eq('id', id);
    if (error) {
      await get().fetchGoals();
      handleSupabaseError(error);
    }
  },

  getTotalAllocated: () => {
    return get().goals.reduce((sum, g) => sum + g.current_amount, 0);
  },
}));
