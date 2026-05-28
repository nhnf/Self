import { create } from 'zustand';
import { supabase } from '@/lib/supabase';
import type { Wallet, CreateWalletDto } from '@/types';
import { handleSupabaseError } from '@/lib/errors';

interface WalletState {
  wallets: Wallet[];
  isLoading: boolean;

  fetchWallets: () => Promise<void>;
  createWallet: (dto: CreateWalletDto) => Promise<Wallet>;
  archiveWallet: (id: string) => Promise<void>;
  subscribeToWallets: () => () => void;
  getTotalBalance: () => number;
}

export const useWalletStore = create<WalletState>((set, get) => ({
  wallets: [],
  isLoading: false,

  fetchWallets: async () => {
    set({ isLoading: true });
    try {
      const { data, error } = await supabase
        .from('wallets')
        .select('*')
        .eq('is_archived', false)
        .order('created_at', { ascending: true });
      if (error) handleSupabaseError(error);
      set({ wallets: data ?? [] });
    } finally {
      set({ isLoading: false });
    }
  },

  createWallet: async (dto) => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error('Tidak terautentikasi');

    // Optimistic insert
    const optimistic: Wallet = {
      id: crypto.randomUUID(),
      user_id: user.id,
      is_archived: false,
      created_at: new Date().toISOString(),
      ...dto,
    };
    set((s) => ({ wallets: [...s.wallets, optimistic] }));

    const { data, error } = await supabase
      .from('wallets')
      .insert({ ...dto, user_id: user.id })
      .select()
      .single();

    if (error) {
      // Rollback optimistic update
      set((s) => ({ wallets: s.wallets.filter((w) => w.id !== optimistic.id) }));
      handleSupabaseError(error);
    }

    // Replace optimistic with real data
    set((s) => ({ wallets: s.wallets.map((w) => (w.id === optimistic.id ? data : w)) }));
    return data;
  },

  archiveWallet: async (id) => {
    // Optimistic update
    set((s) => ({ wallets: s.wallets.filter((w) => w.id !== id) }));
    const { error } = await supabase.from('wallets').update({ is_archived: true }).eq('id', id);
    if (error) {
      await get().fetchWallets(); // Rollback by refetching
      handleSupabaseError(error);
    }
  },

  /**
   * Subscribe to real-time wallet balance updates (triggered by DB triggers on transactions).
   * Returns an unsubscribe function to call on component unmount.
   */
  subscribeToWallets: () => {
    const channel = supabase
      .channel('wallets-realtime')
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'wallets' },
        (payload) => {
          const updated = payload.new as Wallet;
          set((s) => ({
            wallets: s.wallets.map((w) => (w.id === updated.id ? { ...w, balance: updated.balance } : w)),
          }));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  },

  getTotalBalance: () => {
    return get().wallets.reduce((sum, w) => sum + w.balance, 0);
  },
}));
