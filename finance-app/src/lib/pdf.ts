import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { formatCurrency, formatDate, monthLabel } from "@/lib/utils";
import type { Account, Category, Transaction } from "@/types";

interface ReportInput {
  month: string; // yyyy-mm-01
  currency: string;
  userName: string;
  accounts: Account[];
  categories: Category[];
  transactions: Transaction[]; // already filtered to the month
  accountBalance: (id: string) => number;
}

export function generateMonthlyReportPDF(input: ReportInput) {
  const { month, currency, userName, accounts, categories, transactions, accountBalance } = input;
  const doc = new jsPDF({ unit: "pt", format: "a4" });

  const income = transactions.filter((t) => t.type === "income").reduce((s, t) => s + Number(t.amount), 0);
  const expense = transactions.filter((t) => t.type === "expense").reduce((s, t) => s + Number(t.amount), 0);
  const net = income - expense;

  // Header
  doc.setFillColor(14, 17, 22);
  doc.rect(0, 0, 595, 90, "F");
  doc.setTextColor(244, 241, 232);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("DuitGue — Laporan Keuangan Bulanan", 40, 40);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(192, 138, 62);
  doc.text(`${monthLabel(month)} · ${userName}`, 40, 60);

  let y = 118;
  doc.setTextColor(20, 20, 20);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Ringkasan", 40, y);
  y += 10;

  autoTable(doc, {
    startY: y,
    head: [["Pemasukan", "Pengeluaran", "Selisih Bersih"]],
    body: [[formatCurrency(income, currency), formatCurrency(expense, currency), formatCurrency(net, currency)]],
    theme: "grid",
    headStyles: { fillColor: [22, 27, 34], textColor: [244, 241, 232] },
    bodyStyles: { textColor: [30, 30, 30] },
    styles: { fontSize: 10, cellPadding: 8 },
  });

  // Accounts table
  // @ts-ignore
  y = doc.lastAutoTable.finalY + 24;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Saldo Akun", 40, y);
  y += 10;

  autoTable(doc, {
    startY: y,
    head: [["Akun", "Jenis", "Saldo"]],
    body: accounts.map((a) => [a.name, a.type, formatCurrency(accountBalance(a.id), currency)]),
    theme: "grid",
    headStyles: { fillColor: [22, 27, 34], textColor: [244, 241, 232] },
    styles: { fontSize: 10, cellPadding: 6 },
  });

  // Category breakdown
  const catMap = new Map<string, number>();
  for (const t of transactions) {
    if (t.type !== "expense" || !t.category_id) continue;
    catMap.set(t.category_id, (catMap.get(t.category_id) || 0) + Number(t.amount));
  }
  const catRows = Array.from(catMap.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([id, amt]) => {
      const cat = categories.find((c) => c.id === id);
      const pct = expense > 0 ? Math.round((amt / expense) * 100) : 0;
      return [cat?.name || "Lainnya", formatCurrency(amt, currency), `${pct}%`];
    });

  if (catRows.length > 0) {
    // @ts-ignore
    y = doc.lastAutoTable.finalY + 24;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("Pengeluaran per Kategori", 40, y);
    y += 10;
    autoTable(doc, {
      startY: y,
      head: [["Kategori", "Jumlah", "% dari total"]],
      body: catRows,
      theme: "grid",
      headStyles: { fillColor: [22, 27, 34], textColor: [244, 241, 232] },
      styles: { fontSize: 10, cellPadding: 6 },
    });
  }

  // Transaction list
  // @ts-ignore
  y = doc.lastAutoTable.finalY + 24;
  if (y > 700) {
    doc.addPage();
    y = 50;
  }
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("Rincian Transaksi", 40, y);
  y += 10;

  const txRows = transactions
    .slice()
    .sort((a, b) => (a.occurred_at < b.occurred_at ? 1 : -1))
    .map((t) => {
      const cat = categories.find((c) => c.id === t.category_id);
      const account = accounts.find((a) => a.id === t.account_id);
      const sign = t.type === "income" ? "+" : t.type === "expense" ? "-" : "";
      return [
        formatDate(t.occurred_at),
        account?.name || "-",
        cat?.name || (t.type === "transfer" ? "Transfer" : "-"),
        `${sign}${formatCurrency(t.amount, currency)}`,
      ];
    });

  autoTable(doc, {
    startY: y,
    head: [["Tanggal", "Akun", "Kategori", "Jumlah"]],
    body: txRows,
    theme: "striped",
    headStyles: { fillColor: [22, 27, 34], textColor: [244, 241, 232] },
    styles: { fontSize: 9, cellPadding: 5 },
    margin: { bottom: 40 },
  });

  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(140, 140, 140);
    doc.text(`Dibuat otomatis oleh DuitGue — Personal Finance Manager · Halaman ${i} dari ${pageCount}`, 40, 820);
  }

  doc.save(`laporan-keuangan-${month.slice(0, 7)}.pdf`);
}
