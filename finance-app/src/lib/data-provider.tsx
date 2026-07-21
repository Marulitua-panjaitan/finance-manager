"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { createClient } from "@/lib/supabase/client";
import type {
  Account,
  Budget,
  Category,
  GoalContribution,
  Profile,
  SavingsGoal,
  Transaction,
} from "@/types";
import { monthKey } from "@/lib/utils";

interface AppDataContextValue {
  loading: boolean;
  profile: Profile | null;
  accounts: Account[];
  categories: Category[];
  transactions: Transaction[];
  budgets: Budget[];
  goals: SavingsGoal[];
  contributions: GoalContribution[];
  currentMonth: string;
  setCurrentMonth: (m: string) => void;
  refreshAll: () => Promise<void>;
  accountBalance: (accountId: string) => number;
}

const AppDataContext = createContext<AppDataContextValue | null>(null);

export function AppDataProvider({ children }: { children: React.ReactNode }) {
  const supabase = createClient();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [goals, setGoals] = useState<SavingsGoal[]>([]);
  const [contributions, setContributions] = useState<GoalContribution[]>([]);
  const [currentMonth, setCurrentMonth] = useState<string>(monthKey());

  const refreshAll = useCallback(async () => {
    setLoading(true);
    const { data: userData } = await supabase.auth.getUser();
    const uid = userData.user?.id;
    if (!uid) {
      setLoading(false);
      return;
    }

    const [profileRes, accountsRes, categoriesRes, txRes, budgetsRes, goalsRes, contribRes] =
      await Promise.all([
        supabase.from("profiles").select("*").eq("id", uid).maybeSingle(),
        supabase.from("accounts").select("*").eq("is_archived", false).order("created_at"),
        supabase.from("categories").select("*").order("kind").order("name"),
        supabase.from("transactions").select("*").order("occurred_at", { ascending: false }).limit(500),
        supabase.from("budgets").select("*"),
        supabase.from("savings_goals").select("*").eq("is_archived", false).order("created_at"),
        supabase.from("goal_contributions").select("*").order("occurred_at", { ascending: false }),
      ]);

    setProfile(profileRes.data as Profile | null);
    setAccounts((accountsRes.data as Account[]) || []);
    setCategories((categoriesRes.data as Category[]) || []);
    setTransactions((txRes.data as Transaction[]) || []);
    setBudgets((budgetsRes.data as Budget[]) || []);
    setGoals((goalsRes.data as SavingsGoal[]) || []);
    setContributions((contribRes.data as GoalContribution[]) || []);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  const accountBalance = useCallback(
    (accountId: string) => {
      const account = accounts.find((a) => a.id === accountId);
      if (!account) return 0;
      let balance = Number(account.starting_balance) || 0;
      for (const tx of transactions) {
        if (tx.account_id === accountId) {
          if (tx.type === "income") balance += Number(tx.amount);
          else if (tx.type === "expense") balance -= Number(tx.amount);
          else if (tx.type === "transfer") balance -= Number(tx.amount);
        }
        if (tx.transfer_account_id === accountId && tx.type === "transfer") {
          balance += Number(tx.amount);
        }
      }
      return balance;
    },
    [accounts, transactions]
  );

  const value = useMemo(
    () => ({
      loading,
      profile,
      accounts,
      categories,
      transactions,
      budgets,
      goals,
      contributions,
      currentMonth,
      setCurrentMonth,
      refreshAll,
      accountBalance,
    }),
    [
      loading,
      profile,
      accounts,
      categories,
      transactions,
      budgets,
      goals,
      contributions,
      currentMonth,
      refreshAll,
      accountBalance,
    ]
  );

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error("useAppData must be used within AppDataProvider");
  return ctx;
}
