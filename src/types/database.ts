// ─── Supabase Database Types ──────────────────────────────────────────────────
// Generated from schema — update when schema changes

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          updated_at: string;
          username: string;
          currency: string;
          avatar_url: string | null;
        };
        Insert: {
          id: string;
          updated_at?: string;
          username: string;
          currency?: string;
          avatar_url?: string | null;
        };
        Update: {
          id?: string;
          updated_at?: string;
          username?: string;
          currency?: string;
          avatar_url?: string | null;
        };
      };
      wallets: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          type: 'cash' | 'bank' | 'e-wallet';
          balance: number;
          is_archived: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          type: 'cash' | 'bank' | 'e-wallet';
          balance?: number;
          is_archived?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          type?: 'cash' | 'bank' | 'e-wallet';
          balance?: number;
          is_archived?: boolean;
          created_at?: string;
        };
      };
      categories: {
        Row: {
          id: string;
          user_id: string | null;
          name: string;
          type: 'income' | 'expense';
          icon_name: string;
          color_hex: string;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          name: string;
          type: 'income' | 'expense';
          icon_name?: string;
          color_hex?: string;
        };
        Update: {
          id?: string;
          user_id?: string | null;
          name?: string;
          type?: 'income' | 'expense';
          icon_name?: string;
          color_hex?: string;
        };
      };
      transactions: {
        Row: {
          id: string;
          user_id: string;
          wallet_id: string;
          to_wallet_id: string | null;
          category_id: string | null;
          amount: number;
          type: 'income' | 'expense' | 'transfer';
          description: string | null;
          transaction_date: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          wallet_id: string;
          to_wallet_id?: string | null;
          category_id?: string | null;
          amount: number;
          type: 'income' | 'expense' | 'transfer';
          description?: string | null;
          transaction_date?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          wallet_id?: string;
          to_wallet_id?: string | null;
          category_id?: string | null;
          amount?: number;
          type?: 'income' | 'expense' | 'transfer';
          description?: string | null;
          transaction_date?: string;
          created_at?: string;
        };
      };
      savings: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          target_amount: number;
          current_amount: number;
          target_date: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          target_amount: number;
          current_amount?: number;
          target_date?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          target_amount?: number;
          current_amount?: number;
          target_date?: string | null;
          created_at?: string;
        };
      };
      budgets: {
        Row: {
          id: string;
          user_id: string;
          category_id: string;
          amount_limit: number;
          month: number;
          year: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          category_id: string;
          amount_limit: number;
          month: number;
          year: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          category_id?: string;
          amount_limit?: number;
          month?: number;
          year?: number;
          created_at?: string;
        };
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
  };
}
