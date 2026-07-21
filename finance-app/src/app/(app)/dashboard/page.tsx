"use client";

import { useMemo } from "react";
import { useAppData } from "@/lib/data-provider";
import TopBar from "@/components/TopBar";
import { StatCard, ProgressBar, EmptyState } from "@/components/ui";
import BalanceGauge from "@/components/BalanceGauge";
import CategoryDoughnut from "@/components/charts/CategoryDoughnut";
import TrendChart from "@/components/charts/TrendChart";
import { formatCurrency, formatDate, monthKey, monthLabel, percentage } from "@/lib/utils";
import { Wallet, TrendingUp, TrendingDown, PiggyBank } from "lucide-react";
import Link from "next/link";

export default function DashboardPage() {
  const { loading, profile, accounts, categories, transactions, budgets, goals, accountBalance } = useAppData();
  const currency = profile?.currency || "IDR";
  const thisMonth = monthKey();

  const monthTx = useMemo(
    () => transactions.filter((t) => t.occurred_at.slice(0, 7) === thisMonth.slice(0, 7)),
    [transactions, thisMonth]
  );

  const totalBalance = useMemo(
    () => accounts.reduce((sum, a) => sum + accountBalance(a.id), 0),
    [accounts, accountBalance]
  );

  const incomeThisMonth = monthTx.filter((t) => t.type === "income").reduce((s, t) => s + Number(t.amount), 0);
  const expenseThisMonth = monthTx.filter((t) => t.type === "expense").reduce((s, t) => s + Number(t.amount), 0);
  const savingsRate = incomeThisMonth > 0 ? Math.round(((incomeThisMonth - expenseThisMonth) / incomeThisMonth) * 100) : 0;

  const totalBudget = budgets
    .filter((b) => b.month.slice(0, 7) === thisMonth.slice(0, 7))
    .reduce((s, b) => s + Number(b.amount), 0);
  const budgetUsedPercent = percentage(expenseThisMonth, totalBudget);
  const budgetTone = budgetUsedPercent >= 100 ? "red" : budgetUsedPercent >= 80 ? "brass" : "green";

  const categoryBreakdown = useMemo(() => {
    const map = new Map<string, number>();
    for (const t of monthTx) {
      if (t.type !== "expense" || !t.category_id) continue;
      map.set(t.category_id, (map.get(t.category_id) || 0) + Number(t.amount));
    }
    return Array.from(map.entries())
      .map(([catId, value]) => {
        const cat = categories.find((c) => c.id === catId);
        return { label: cat?.name || "Lainnya", value, color: cat?.color || "#C08A3E" };
      })
      .sort((a, b) => b.value - a.value);
  }, [monthTx, categories]);

  const trend = useMemo(() => {
    const months: { key: string; label: string }[] = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({ key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`, label: d.toLocaleDateString("id-ID", { month: "short" }) });
    }
    const income = months.map((m) => transactions.filter((t) => t.type === "income" && t.occurred_at.slice(0, 7) === m.key).reduce((s, t) => s + Number(t.amount), 0));
    const expense = months.map((m) => transactions.filter((t) => t.type === "expense" && t.occurred_at.slice(0, 7) === m.key).reduce((s, t) => s + Number(t.amount), 0));
    return { labels: months.map((m) => m.label), income, expense };
  }, [transactions]);

  const recentTx = transactions.slice(0, 6);

  if (loading) {
    return (
      <div>
        <TopBar title="Ringkasan" subtitle={monthLabel(thisMonth)} />
        <div className="grid gap-4 p-4 sm:p-6 lg:p-8">
          <div className="panel h-32 animate-pulse" />
          <div className="panel h-64 animate-pulse" />
        </div>
      </div>
    );
  }

  if (accounts.length === 0) {
    return (
      <div>
        <TopBar title="Ringkasan" subtitle={monthLabel(thisMonth)} />
        <div className="p-4 sm:p-6 lg:p-8">
          <EmptyState
            title="Belum ada akun"
            description="Tambahkan akun pertama Anda (bank, tunai, atau e-wallet) untuk mulai mencatat transaksi."
            action={
              <Link href="/accounts" className="btn-primary">
                Tambah akun
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  return (
    <div>
      <TopBar title="Ringkasan" subtitle={monthLabel(thisMonth)} />
      <div className="space-y-5 p-4 sm:p-6 lg:p-8">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <StatCard label="Total saldo" value={formatCurrency(totalBalance, currency)} icon={Wallet} />
          <StatCard label="Pemasukan bulan ini" value={formatCurrency(incomeThisMonth, currency)} icon={TrendingUp} tone="green" />
          <StatCard label="Pengeluaran bulan ini" value={formatCurrency(expenseThisMonth, currency)} icon={TrendingDown} tone="red" />
          <StatCard label="Tingkat menabung" value={`${savingsRate}%`} icon={PiggyBank} tone={savingsRate >= 0 ? "brass" : "red"} />
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <div className="panel flex flex-col items-center justify-center p-6">
            <p className="label-caption mb-2 self-start">Kesehatan budget bulan ini</p>
            {totalBudget > 0 ? (
              <BalanceGauge
                percent={budgetUsedPercent}
                label={`${formatCurrency(expenseThisMonth, currency)} dari ${formatCurrency(totalBudget, currency)}`}
                valueLabel={`${budgetUsedPercent}%`}
                tone={budgetTone}
              />
            ) : (
              <div className="flex h-40 flex-col items-center justify-center gap-2 text-center">
                <p className="text-sm text-ink50">Anda belum mengatur budget bulan ini.</p>
                <Link href="/budget" className="text-sm text-brass hover:text-brass-light">
                  Atur budget →
                </Link>
              </div>
            )}
          </div>

          <div className="panel p-5 sm:p-6 lg:col-span-2">
            <p className="label-caption mb-4">Pengeluaran per kategori</p>
            <CategoryDoughnut data={categoryBreakdown} currency={currency} />
          </div>
        </div>

        <div className="panel p-5 sm:p-6">
          <p className="label-caption mb-4">Tren 6 bulan terakhir</p>
          <div className="h-64">
            <TrendChart labels={trend.labels} income={trend.income} expense={trend.expense} currency={currency} />
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <div className="panel p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <p className="label-caption">Transaksi terbaru</p>
              <Link href="/transactions" className="text-xs text-brass hover:text-brass-light">
                Lihat semua
              </Link>
            </div>
            {recentTx.length === 0 ? (
              <p className="text-sm text-ink50">Belum ada transaksi.</p>
            ) : (
              <ul className="divide-y divide-line">
                {recentTx.map((t) => {
                  const cat = categories.find((c) => c.id === t.category_id);
                  const account = accounts.find((a) => a.id === t.account_id);
                  return (
                    <li key={t.id} className="flex items-center justify-between py-2.5">
                      <div className="min-w-0">
                        <p className="truncate text-sm text-paper">{cat?.name || t.note || "Transaksi"}</p>
                        <p className="text-xs text-ink50">
                          {account?.name} · {formatDate(t.occurred_at)}
                        </p>
                      </div>
                      <p
                        className={`tabular text-sm font-semibold ${
                          t.type === "income" ? "text-signal-green" : t.type === "expense" ? "text-signal-red" : "text-paper"
                        }`}
                      >
                        {t.type === "income" ? "+" : t.type === "expense" ? "-" : ""}
                        {formatCurrency(t.amount, currency)}
                      </p>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="panel p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <p className="label-caption">Target tabungan</p>
              <Link href="/goals" className="text-xs text-brass hover:text-brass-light">
                Kelola
              </Link>
            </div>
            {goals.length === 0 ? (
              <p className="text-sm text-ink50">Belum ada target tabungan.</p>
            ) : (
              <ul className="space-y-4">
                {goals.slice(0, 4).map((g) => {
                  const pct = percentage(g.current_amount, g.target_amount);
                  return (
                    <li key={g.id}>
                      <div className="mb-1.5 flex items-center justify-between text-sm">
                        <span className="text-paper">{g.name}</span>
                        <span className="tabular text-ink50">{pct}%</span>
                      </div>
                      <ProgressBar percent={pct} tone="green" />
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
