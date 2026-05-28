import { create } from 'zustand';
import { supabase } from '@/lib/supabase';
import type { Category, CreateCategoryDto } from '@/types';
import { handleSupabaseError } from '@/lib/errors';

interface CategoryState {
  categories: Category[];
  isLoading: boolean;

  fetchCategories: () => Promise<void>;
  createCategory: (dto: CreateCategoryDto) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
}

export const useCategoryStore = create<CategoryState>((set) => ({
  categories: [],
  isLoading: false,

  fetchCategories: async () => {
    set({ isLoading: true });
    try {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('name', { ascending: true });
      if (error) handleSupabaseError(error);
      set({ categories: data ?? [] });
    } finally {
      set({ isLoading: false });
    }
  },

  createCategory: async (dto) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Tidak terautentikasi');

    const { data, error } = await supabase
      .from('categories')
      .insert({ ...dto, user_id: user.id })
      .select()
      .single();
    if (error) handleSupabaseError(error);
    set((s) => ({ categories: [...s.categories, data] }));
  },

  deleteCategory: async (id) => {
    const { error } = await supabase.from('categories').delete().eq('id', id);
    if (error) handleSupabaseError(error);
    set((s) => ({ categories: s.categories.filter((c) => c.id !== id) }));
  },
}));
