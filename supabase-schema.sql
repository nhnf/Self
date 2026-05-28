-- ============================================================
-- FinTrack Web — Supabase Database Schema
-- Jalankan script ini di Supabase SQL Editor
-- ============================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ─── 1. PROFILES ─────────────────────────────────────────────────────────────
create table public.profiles (
    id uuid references auth.users on delete cascade primary key,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
    username text not null,
    currency text default 'IDR' not null,
    avatar_url text
);

alter table public.profiles enable row level security;

create policy "Pengguna hanya dapat melihat profil sendiri"
    on public.profiles for select using (auth.uid() = id);

create policy "Pengguna dapat mengubah profil sendiri"
    on public.profiles for update using (auth.uid() = id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
    insert into public.profiles (id, username, currency)
    values (new.id, coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)), 'IDR');
    return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
    after insert on auth.users
    for each row execute function public.handle_new_user();

-- ─── 2. WALLETS ──────────────────────────────────────────────────────────────
create table public.wallets (
    id uuid default gen_random_uuid() primary key,
    user_id uuid references public.profiles(id) on delete cascade not null,
    name text not null,
    type text not null check (type in ('cash', 'bank', 'e-wallet')),
    balance numeric(15, 2) default 0.00 not null,
    is_archived boolean default false not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.wallets enable row level security;

create policy "CRUD dompet sendiri"
    on public.wallets for all using (auth.uid() = user_id);

-- ─── 3. CATEGORIES ───────────────────────────────────────────────────────────
create table public.categories (
    id uuid default gen_random_uuid() primary key,
    user_id uuid references public.profiles(id) on delete cascade,
    name text not null,
    type text check (type in ('income', 'expense')) not null,
    icon_name text default '📦' not null,
    color_hex text default '#5E6AD2' not null
);

alter table public.categories enable row level security;

create policy "Lihat kategori bawaan dan milik sendiri"
    on public.categories for select
    using (user_id is null or auth.uid() = user_id);

create policy "CUD kategori sendiri"
    on public.categories for all
    using (auth.uid() = user_id);

-- Seed default categories
insert into public.categories (name, type, icon_name, color_hex) values
    ('Makanan & Minuman', 'expense', '🍔', '#EF4444'),
    ('Transportasi', 'expense', '🚗', '#F97316'),
    ('Belanja', 'expense', '🛍️', '#8B5CF6'),
    ('Hiburan', 'expense', '🎮', '#EC4899'),
    ('Kesehatan', 'expense', '💊', '#10B981'),
    ('Pendidikan', 'expense', '📚', '#3B82F6'),
    ('Tagihan & Utilitas', 'expense', '💡', '#F59E0B'),
    ('Lainnya', 'expense', '📦', '#64748B'),
    ('Gaji', 'income', '💼', '#10B981'),
    ('Freelance', 'income', '💻', '#6366F1'),
    ('Investasi', 'income', '📈', '#0EA5E9'),
    ('Hadiah', 'income', '🎁', '#F59E0B');

-- ─── 4. TRANSACTIONS ─────────────────────────────────────────────────────────
create table public.transactions (
    id uuid default gen_random_uuid() primary key,
    user_id uuid references public.profiles(id) on delete cascade not null,
    wallet_id uuid references public.wallets(id) on delete restrict not null,
    to_wallet_id uuid references public.wallets(id) on delete restrict,
    category_id uuid references public.categories(id) on delete set null,
    amount numeric(15, 2) not null check (amount > 0),
    type text check (type in ('income', 'expense', 'transfer')) not null,
    description text,
    transaction_date date default current_date not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.transactions enable row level security;

create policy "CRUD transaksi sendiri"
    on public.transactions for all using (auth.uid() = user_id);

-- ─── 5. SAVINGS GOALS ────────────────────────────────────────────────────────
create table public.savings (
    id uuid default gen_random_uuid() primary key,
    user_id uuid references public.profiles(id) on delete cascade not null,
    title text not null,
    target_amount numeric(15, 2) not null check (target_amount > 0),
    current_amount numeric(15, 2) default 0.00 not null,
    target_date date,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.savings enable row level security;

create policy "CRUD tabungan sendiri"
    on public.savings for all using (auth.uid() = user_id);

-- ─── 6. BUDGETS ──────────────────────────────────────────────────────────────
create table public.budgets (
    id uuid default gen_random_uuid() primary key,
    user_id uuid references public.profiles(id) on delete cascade not null,
    category_id uuid references public.categories(id) on delete cascade not null,
    amount_limit numeric(15, 2) not null check (amount_limit > 0),
    month integer not null check (month between 1 and 12),
    year integer not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    unique(user_id, category_id, month, year)
);

alter table public.budgets enable row level security;

create policy "CRUD anggaran sendiri"
    on public.budgets for all using (auth.uid() = user_id);

-- ─── 7. TRIGGER: Auto-update wallet balance ───────────────────────────────────
create or replace function public.handle_transaction_mutation()
returns trigger as $$
begin
    -- INSERT: tambah/kurangi saldo sesuai tipe transaksi
    if (TG_OP = 'INSERT') then
        if (NEW.type = 'income') then
            update public.wallets set balance = balance + NEW.amount where id = NEW.wallet_id;
        elsif (NEW.type = 'expense') then
            update public.wallets set balance = balance - NEW.amount where id = NEW.wallet_id;
        elsif (NEW.type = 'transfer') then
            update public.wallets set balance = balance - NEW.amount where id = NEW.wallet_id;
            update public.wallets set balance = balance + NEW.amount where id = NEW.to_wallet_id;
        end if;

    -- DELETE: balikkan efek transaksi yang dihapus
    elsif (TG_OP = 'DELETE') then
        if (OLD.type = 'income') then
            update public.wallets set balance = balance - OLD.amount where id = OLD.wallet_id;
        elsif (OLD.type = 'expense') then
            update public.wallets set balance = balance + OLD.amount where id = OLD.wallet_id;
        elsif (OLD.type = 'transfer') then
            update public.wallets set balance = balance + OLD.amount where id = OLD.wallet_id;
            update public.wallets set balance = balance - OLD.amount where id = OLD.to_wallet_id;
        end if;

    -- UPDATE: balikkan efek lama, terapkan efek baru
    elsif (TG_OP = 'UPDATE') then
        -- Reverse old transaction
        if (OLD.type = 'income') then
            update public.wallets set balance = balance - OLD.amount where id = OLD.wallet_id;
        elsif (OLD.type = 'expense') then
            update public.wallets set balance = balance + OLD.amount where id = OLD.wallet_id;
        elsif (OLD.type = 'transfer') then
            update public.wallets set balance = balance + OLD.amount where id = OLD.wallet_id;
            update public.wallets set balance = balance - OLD.amount where id = OLD.to_wallet_id;
        end if;
        -- Apply new transaction
        if (NEW.type = 'income') then
            update public.wallets set balance = balance + NEW.amount where id = NEW.wallet_id;
        elsif (NEW.type = 'expense') then
            update public.wallets set balance = balance - NEW.amount where id = NEW.wallet_id;
        elsif (NEW.type = 'transfer') then
            update public.wallets set balance = balance - NEW.amount where id = NEW.wallet_id;
            update public.wallets set balance = balance + NEW.amount where id = NEW.to_wallet_id;
        end if;
    end if;
    return null;
end;
$$ language plpgsql security definer;

create trigger on_transaction_commit
    after insert or update or delete on public.transactions
    for each row execute function public.handle_transaction_mutation();
