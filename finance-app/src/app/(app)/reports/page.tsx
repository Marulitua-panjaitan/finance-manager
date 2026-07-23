"use client";

import { useMemo, useState } from "react";
import TopBar from "@/components/TopBar";
import { useAppData } from "@/lib/data-provider";
import { StatCard, EmptyState } from "@/components/ui";
import { formatCurrency, monthLabel, localeFor } from "@/lib/utils";
import { generateMonthlyReportPDF } from "@/lib/pdf";
import { ChevronLeft, ChevronRight, FileDown, TrendingUp, TrendingDown, Scale } from "lucide-react";
import { useLanguage } from "@/lib/i18n";

export default function ReportsPage() {
  const { transactions, accounts, categories, profile, accountBalance, currentMonth, setCurrentMonth } = useAppData();
  const { t, lang } = useLanguage();
  const locale = localeFor(lang);
  const currency = profile?.currency || "IDR";
  const [generating, setGenerating] = useState(false);

  function shiftMonth(delta: number) {
    const [y, m] = currentMonth.split("-").map(Number);
    const d = new Date(y, m - 1 + delta, 1);
    setCurrentMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`);
  }

  const monthTx = useMemo(
    () => transactions.filter((tx) => tx.occurred_at.slice(0, 7) === currentMonth.slice(0, 7)),
    [transactions, currentMonth]
  );

  const income = monthTx.filter((t) => t.type === "income").reduce((s, t) => s + Number(t.amount), 0);
  const expense = monthTx.filter((t) => t.type === "expense").reduce((s, t) => s + Number(t.amount), 0);

  async function handleDownload() {
    setGenerating(true);
    try {
      generateMonthlyReportPDF({
        month: currentMonth,
        currency,
        userName: profile?.full_name || t("common.user"),
        accounts,
        categories,
        transactions: monthTx,
        accountBalance,
        lang,
      });
    } finally {
      setGenerating(false);
    }
  }

  return (
    <div>
      <TopBar title={t("reports.title")} subtitle={t("reports.subtitle")} />
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button onClick={() => shiftMonth(-1)} className="btn-ghost !p-2">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <p className="w-40 text-center font-display text-base text-paper">{monthLabel(currentMonth, locale)}</p>
            <button onClick={() => shiftMonth(1)} className="btn-ghost !p-2">
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {monthTx.length === 0 ? (
          <EmptyState title={t("reports.emptyTitle")} description={t("reports.emptyDesc")} />
        ) : (
          <>
            <div className="mb-5 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
              <StatCard label={t("reports.income")} value={formatCurrency(income, currency)} icon={TrendingUp} tone="green" />
              <StatCard label={t("reports.expense")} value={formatCurrency(expense, currency)} icon={TrendingDown} tone="red" />
              <StatCard label={t("reports.netDiff")} value={formatCurrency(income - expense, currency)} icon={Scale} tone="brass" />
            </div>

            <div className="panel p-6">
              <p className="font-display text-base text-paper">
                {t("reports.reportFor")} {monthLabel(currentMonth, locale)}
              </p>
              <p className="mt-1 text-sm text-ink50">{t("reports.reportDesc")}</p>
              <button onClick={handleDownload} disabled={generating} className="btn-primary mt-5">
                <FileDown className="h-4 w-4" />
                {generating ? t("reports.generating") : t("reports.download")}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
