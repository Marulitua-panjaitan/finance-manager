"use client";

import { useMemo } from "react";
import { useAppData } from "@/lib/data-provider";
import TopBar from "@/components/TopBar";
import { StatCard, ProgressBar, EmptyState } from "@/components/ui";
import BalanceGauge from "@/components/BalanceGauge";
import CategoryDoughnut from "@/components/charts/CategoryDoughnut";
import TrendChart from "@/components/charts/TrendChart";
import { formatCurrency, formatDate, monthKey, monthLabel, percentage, localeFor } from "@/lib/utils";
import { Wallet, TrendingUp, TrendingDown, PiggyBank } from "lucide-react";
import Link from "next/link";
import { useLanguage } from "@/lib/i18n";

export default function DashboardPage() {
  const { loading, profile, accounts, categories, transactions, budgets, goals, accountBalance } = useAppData();
  const { t, lang } = useLanguage();
  const locale = localeFor(lang);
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
        return { label: cat?.name || "—", value, color: cat?.color || "#C08A3E" };
      })
      .sort((a, b) => b.value - a.value);
  }, [monthTx, categories]);

  const trend = useMemo(() => {
    const months: { key: string; label: string }[] = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({ key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`, label: d.toLocaleDateString(locale, { month: "short" }) });
    }
    const income = months.map((m) => transactions.filter((t) => t.type === "income" && t.occurred_at.slice(0, 7) === m.key).reduce((s, t) => s + Number(t.amount), 0));
    const expense = months.map((m) => transactions.filter((t) => t.type === "expense" && t.occurred_at.slice(0, 7) === m.key).reduce((s, t) => s + Number(t.amount), 0));
    return { labels: months.map((m) => m.label), income, expense };
  }, [transactions, locale]);

  const recentTx = transactions.slice(0, 6);

  if (loading) {
    return (
      <div>
        <TopBar title={t("dashboard.title")} subtitle={monthLabel(thisMonth, locale)} />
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
        <TopBar title={t("dashboard.title")} subtitle={monthLabel(thisMonth, locale)} />
        <div className="p-4 sm:p-6 lg:p-8">
          <EmptyState
            title={t("dashboard.noAccountsTitle")}
            description={t("dashboard.noAccountsDesc")}
            action={
              <Link href="/accounts" className="btn-primary">
                {t("dashboard.addAccount")}
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  return (
    <div>
      <TopBar title={t("dashboard.title")} subtitle={monthLabel(thisMonth, locale)} />
      <div className="space-y-5 p-4 sm:p-6 lg:p-8">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <StatCard label={t("dashboard.totalBalance")} value={formatCurrency(totalBalance, currency)} icon={Wallet} />
          <StatCard label={t("dashboard.incomeThisMonth")} value={formatCurrency(incomeThisMonth, currency)} icon={TrendingUp} tone="green" />
          <StatCard label={t("dashboard.expenseThisMonth")} value={formatCurrency(expenseThisMonth, currency)} icon={TrendingDown} tone="red" />
          <StatCard label={t("dashboard.savingsRate")} value={`${savingsRate}%`} icon={PiggyBank} tone={savingsRate >= 0 ? "brass" : "red"} />
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <div className="panel flex flex-col items-center justify-center p-6">
            <p className="label-caption mb-2 self-start">{t("dashboard.budgetHealth")}</p>
            {totalBudget > 0 ? (
              <BalanceGauge
                percent={budgetUsedPercent}
                label={`${formatCurrency(expenseThisMonth, currency)} / ${formatCurrency(totalBudget, currency)}`}
                valueLabel={`${budgetUsedPercent}%`}
                tone={budgetTone}
              />
            ) : (
              <div className="flex h-40 flex-col items-center justify-center gap-2 text-center">
                <p className="text-sm text-ink50">{t("dashboard.noBudget")}</p>
                <Link href="/budget" className="text-sm text-brass hover:text-brass-light">
                  {t("dashboard.setBudget")}
                </Link>
              </div>
            )}
          </div>

          <div className="panel p-5 sm:p-6 lg:col-span-2">
            <p className="label-caption mb-4">{t("dashboard.spendingByCategory")}</p>
            <CategoryDoughnut data={categoryBreakdown} currency={currency} />
          </div>
        </div>

        <div className="panel p-5 sm:p-6">
          <p className="label-caption mb-4">{t("dashboard.trend")}</p>
          <div className="h-64">
            <TrendChart labels={trend.labels} income={trend.income} expense={trend.expense} currency={currency} />
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <div className="panel p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <p className="label-caption">{t("dashboard.recentTransactions")}</p>
              <Link href="/transactions" className="text-xs text-brass hover:text-brass-light">
                {t("common.viewAll")}
              </Link>
            </div>
            {recentTx.length === 0 ? (
              <p className="text-sm text-ink50">{t("dashboard.noTransactions")}</p>
            ) : (
              <ul className="divide-y divide-line">
                {recentTx.map((tx) => {
                  const cat = categories.find((c) => c.id === tx.category_id);
                  const account = accounts.find((a) => a.id === tx.account_id);
                  return (
                    <li key={tx.id} className="flex items-center justify-between py-2.5">
                      <div className="min-w-0">
                        <p className="truncate text-sm text-paper">{cat?.name || tx.note || "—"}</p>
                        <p className="text-xs text-ink50">
                          {account?.name} · {formatDate(tx.occurred_at, {}, locale)}
                        </p>
                      </div>
                      <p
                        className={`tabular text-sm font-semibold ${
                          tx.type === "income" ? "text-signal-green" : tx.type === "expense" ? "text-signal-red" : "text-paper"
                        }`}
                      >
                        {tx.type === "income" ? "+" : tx.type === "expense" ? "-" : ""}
                        {formatCurrency(tx.amount, currency)}
                      </p>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="panel p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <p className="label-caption">{t("dashboard.savingsGoals")}</p>
              <Link href="/goals" className="text-xs text-brass hover:text-brass-light">
                {t("common.manage")}
              </Link>
            </div>
            {goals.length === 0 ? (
              <p className="text-sm text-ink50">{t("dashboard.noGoals")}</p>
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
