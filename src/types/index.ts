// ─── Domain Types ────────────────────────────────────────────────────────────

export interface Profile {
  id: string;
  updated_at: string;
  username: string;
  currency: string;
  avatar_url: string | null;
}

export type WalletType = 'cash' | 'bank' | 'e-wallet';

export interface Wallet {
  id: string;
  user_id: string;
  name: string;
  type: WalletType;
  balance: number;
  is_archived: boolean;
  created_at: string;
}

export type TransactionType = 'income' | 'expense' | 'transfer';

export interface Category {
  id: string;
  user_id: string | null;
  name: string;
  type: 'income' | 'expense';
  icon_name: string;
  color_hex: string;
}

export interface Transaction {
  id: string;
  user_id: string;
  wallet_id: string;
  to_wallet_id: string | null;
  category_id: string | null;
  amount: number;
  type: TransactionType;
  description: string | null;
  transaction_date: string;
  created_at: string;
  // joined fields
  wallet?: Wallet;
  to_wallet?: Wallet;
  category?: Category;
}

export interface SavingsGoal {
  id: string;
  user_id: string;
  title: string;
  target_amount: number;
  current_amount: number;
  target_date: string | null;
  created_at: string;
}

export interface Budget {
  id: string;
  user_id: string;
  category_id: string;
  amount_limit: number;
  month: number;
  year: number;
  created_at: string;
  // joined
  category?: Category;
  spent?: number;
}

// ─── Form DTOs ────────────────────────────────────────────────────────────────

export interface CreateWalletDto {
  name: string;
  type: WalletType;
  balance: number;
}

export interface CreateTransactionDto {
  wallet_id: string;
  to_wallet_id?: string;
  category_id?: string;
  amount: number;
  type: TransactionType;
  description?: string;
  transaction_date: string;
}

export interface CreateCategoryDto {
  name: string;
  type: 'income' | 'expense';
  icon_name: string;
  color_hex: string;
}

export interface CreateSavingsGoalDto {
  title: string;
  target_amount: number;
  target_date?: string;
}

export interface CreateBudgetDto {
  category_id: string;
  amount_limit: number;
  month: number;
  year: number;
}

// ─── API Response Envelope ────────────────────────────────────────────────────

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  meta?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ApiError {
  success: false;
  error: {
    code: string;
    message: string;
    details?: { field: string; message: string }[];
  };
}

// ─── Filter Types ─────────────────────────────────────────────────────────────

export interface TransactionFilters {
  startDate?: string;
  endDate?: string;
  walletId?: string;
  type?: TransactionType;
  search?: string;
}
