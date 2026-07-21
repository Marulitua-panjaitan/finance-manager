"use client";

import { useMemo, useState } from "react";
import TopBar from "@/components/TopBar";
import { useAppData } from "@/lib/data-provider";
import { StatCard, EmptyState } from "@/components/ui";
import { formatCurrency, monthLabel } from "@/lib/utils";
import { generateMonthlyReportPDF } from "@/lib/pdf";
import { ChevronLeft, ChevronRight, FileDown, TrendingUp, TrendingDown, Scale } from "lucide-react";

export default function ReportsPage() {
  const { transactions, accounts, categories, profile, accountBalance, currentMonth, setCurrentMonth } = useAppData();
  const currency = profile?.currency || "IDR";
  const [generating, setGenerating] = useState(false);

  function shiftMonth(delta: number) {
    const [y, m] = currentMonth.split("-").map(Number);
    const d = new Date(y, m - 1 + delta, 1);
    setCurrentMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`);
  }

  const monthTx = useMemo(
    () => transactions.filter((t) => t.occurred_at.slice(0, 7) === currentMonth.slice(0, 7)),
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
        userName: profile?.full_name || "Pengguna",
        accounts,
        categories,
        transactions: monthTx,
        accountBalance,
      });
    } finally {
      setGenerating(false);
    }
  }

  return (
    <div>
      <TopBar title="Laporan" subtitle="Unduh ringkasan keuangan bulanan sebagai PDF" />
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button onClick={() => shiftMonth(-1)} className="btn-ghost !p-2">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <p className="w-40 text-center font-display text-base text-paper">{monthLabel(currentMonth)}</p>
            <button onClick={() => shiftMonth(1)} className="btn-ghost !p-2">
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {monthTx.length === 0 ? (
          <EmptyState title="Tidak ada data" description="Belum ada transaksi pada bulan ini untuk dilaporkan." />
        ) : (
          <>
            <div className="mb-5 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
              <StatCard label="Pemasukan" value={formatCurrency(income, currency)} icon={TrendingUp} tone="green" />
              <StatCard label="Pengeluaran" value={formatCurrency(expense, currency)} icon={TrendingDown} tone="red" />
              <StatCard label="Selisih bersih" value={formatCurrency(income - expense, currency)} icon={Scale} tone="brass" />
            </div>

            <div className="panel p-6">
              <p className="font-display text-base text-paper">Laporan {monthLabel(currentMonth)}</p>
              <p className="mt-1 text-sm text-ink50">
                Laporan mencakup ringkasan pemasukan/pengeluaran, saldo tiap akun, rincian pengeluaran per kategori, dan
                daftar lengkap transaksi bulan ini — siap diunduh sebagai PDF.
              </p>
              <button onClick={handleDownload} disabled={generating} className="btn-primary mt-5">
                <FileDown className="h-4 w-4" />
                {generating ? "Membuat PDF..." : "Unduh laporan PDF"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
