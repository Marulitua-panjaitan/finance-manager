-- ============================================================
-- Ledger — Personal Finance Manager
-- Supabase schema: run this in the SQL editor of your project
-- ============================================================

create extension if not exists "uuid-ossp";

-- ---------------------------------------------------------------
-- Profiles (extends Supabase auth.users with app-level settings)
-- ---------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  currency text not null default 'IDR',
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Profiles: user can view own" on public.profiles
  for select using (auth.uid() = id);
create policy "Profiles: user can update own" on public.profiles
  for update using (auth.uid() = id);
create policy "Profiles: user can insert own" on public.profiles
  for insert with check (auth.uid() = id);

-- Auto-create a profile row when a new user signs up
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data->>'full_name');
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ---------------------------------------------------------------
-- Accounts (multi-account: bank, cash, e-wallet, etc.)
-- ---------------------------------------------------------------
create table if not exists public.accounts (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  type text not null default 'bank' check (type in ('bank', 'cash', 'ewallet', 'credit', 'other')),
  color text not null default '#C08A3E',
  starting_balance numeric(14,2) not null default 0,
  is_archived boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.accounts enable row level security;

create policy "Accounts: owner full access" on public.accounts
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ---------------------------------------------------------------
-- Categories (income & expense)
-- ---------------------------------------------------------------
create table if not exists public.categories (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  kind text not null default 'expense' check (kind in ('income', 'expense')),
  icon text not null default 'circle',
  color text not null default '#C08A3E',
  created_at timestamptz not null default now()
);

alter table public.categories enable row level security;

create policy "Categories: owner full access" on public.categories
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ---------------------------------------------------------------
-- Transactions
-- ---------------------------------------------------------------
create table if not exists public.transactions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  account_id uuid not null references public.accounts(id) on delete cascade,
  category_id uuid references public.categories(id) on delete set null,
  type text not null default 'expense' check (type in ('income', 'expense', 'transfer')),
  amount numeric(14,2) not null check (amount >= 0),
  note text,
  occurred_at date not null default current_date,
  transfer_account_id uuid references public.accounts(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists transactions_user_date_idx on public.transactions (user_id, occurred_at desc);
create index if not exists transactions_account_idx on public.transactions (account_id);

alter table public.transactions enable row level security;

create policy "Transactions: owner full access" on public.transactions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ---------------------------------------------------------------
-- Monthly Budgets (per category, per month)
-- ---------------------------------------------------------------
create table if not exists public.budgets (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category_id uuid not null references public.categories(id) on delete cascade,
  month date not null, -- store first day of month, e.g. 2026-07-01
  amount numeric(14,2) not null check (amount >= 0),
  created_at timestamptz not null default now(),
  unique (user_id, category_id, month)
);

alter table public.budgets enable row level security;

create policy "Budgets: owner full access" on public.budgets
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ---------------------------------------------------------------
-- Savings Goals
-- ---------------------------------------------------------------
create table if not exists public.savings_goals (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  target_amount numeric(14,2) not null check (target_amount > 0),
  current_amount numeric(14,2) not null default 0,
  target_date date,
  color text not null default '#4E9A6B',
  is_archived boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.savings_goals enable row level security;

create policy "Goals: owner full access" on public.savings_goals
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ---------------------------------------------------------------
-- Savings Goal Contributions (history of deposits/withdrawals)
-- ---------------------------------------------------------------
create table if not exists public.goal_contributions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  goal_id uuid not null references public.savings_goals(id) on delete cascade,
  amount numeric(14,2) not null,
  note text,
  occurred_at date not null default current_date,
  created_at timestamptz not null default now()
);

alter table public.goal_contributions enable row level security;

create policy "Contributions: owner full access" on public.goal_contributions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Keep savings_goals.current_amount in sync with contributions
create or replace function public.apply_goal_contribution()
returns trigger as $$
begin
  if (tg_op = 'INSERT') then
    update public.savings_goals set current_amount = current_amount + new.amount where id = new.goal_id;
  elsif (tg_op = 'DELETE') then
    update public.savings_goals set current_amount = current_amount - old.amount where id = old.goal_id;
  end if;
  return null;
end;
$$ language plpgsql security definer;

drop trigger if exists on_goal_contribution on public.goal_contributions;
create trigger on_goal_contribution
  after insert or delete on public.goal_contributions
  for each row execute procedure public.apply_goal_contribution();

-- ---------------------------------------------------------------
-- Seed default categories for a new user (optional helper, call from app)
-- ---------------------------------------------------------------
create or replace function public.seed_default_categories(p_user_id uuid)
returns void as $$
begin
  insert into public.categories (user_id, name, kind, icon, color) values
    (p_user_id, 'Gaji', 'income', 'wallet', '#4E9A6B'),
    (p_user_id, 'Bonus', 'income', 'gift', '#4E9A6B'),
    (p_user_id, 'Makan & Minum', 'expense', 'utensils', '#C08A3E'),
    (p_user_id, 'Transportasi', 'expense', 'car', '#C08A3E'),
    (p_user_id, 'Tagihan', 'expense', 'receipt', '#B5533C'),
    (p_user_id, 'Belanja', 'expense', 'shopping-bag', '#C08A3E'),
    (p_user_id, 'Hiburan', 'expense', 'film', '#C08A3E'),
    (p_user_id, 'Kesehatan', 'expense', 'heart-pulse', '#B5533C')
  on conflict do nothing;
end;
$$ language plpgsql security definer;
