"use client";

import { useMemo, useState } from "react";
import TopBar from "@/components/TopBar";
import { useAppData } from "@/lib/data-provider";
import { createClient } from "@/lib/supabase/client";
import Modal from "@/components/Modal";
import { EmptyState, ProgressBar } from "@/components/ui";
import { formatCurrency, monthLabel, percentage, cn, localeFor } from "@/lib/utils";
import { Plus, ChevronLeft, ChevronRight, Pencil, Trash2 } from "lucide-react";
import type { Budget } from "@/types";
import { useLanguage } from "@/lib/i18n";

export default function BudgetPage() {
  const { budgets, categories, transactions, profile, currentMonth, setCurrentMonth, refreshAll } = useAppData();
  const supabase = createClient();
  const { t, lang } = useLanguage();
  const locale = localeFor(lang);
  const currency = profile?.currency || "IDR";

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Budget | null>(null);
  const [form, setForm] = useState({ category_id: "", amount: "" });
  const [saving, setSaving] = useState(false);

  const expenseCategories = categories.filter((c) => c.kind === "expense");

  function shiftMonth(delta: number) {
    const [y, m] = currentMonth.split("-").map(Number);
    const d = new Date(y, m - 1 + delta, 1);
    setCurrentMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`);
  }

  const monthBudgets = useMemo(
    () => budgets.filter((b) => b.month.slice(0, 7) === currentMonth.slice(0, 7)),
    [budgets, currentMonth]
  );

  const rows = useMemo(() => {
    return monthBudgets.map((b) => {
      const cat = categories.find((c) => c.id === b.category_id);
      const spent = transactions
        .filter((t) => t.type === "expense" && t.category_id === b.category_id && t.occurred_at.slice(0, 7) === currentMonth.slice(0, 7))
        .reduce((s, t) => s + Number(t.amount), 0);
      return { budget: b, category: cat, spent, pct: percentage(spent, Number(b.amount)) };
    });
  }, [monthBudgets, categories, transactions, currentMonth]);

  const totalBudget = monthBudgets.reduce((s, b) => s + Number(b.amount), 0);
  const totalSpent = rows.reduce((s, r) => s + r.spent, 0);

  function openCreate() {
    setEditing(null);
    setForm({ category_id: expenseCategories[0]?.id || "", amount: "" });
    setOpen(true);
  }

  function openEdit(b: Budget) {
    setEditing(b);
    setForm({ category_id: b.category_id, amount: String(b.amount) });
    setOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const { data: userData } = await supabase.auth.getUser();
    const payload = {
      category_id: form.category_id,
      amount: Number(form.amount) || 0,
      month: currentMonth,
    };

    if (editing) {
      await supabase.from("budgets").update({ amount: payload.amount }).eq("id", editing.id);
    } else {
      await supabase.from("budgets").upsert(
        { ...payload, user_id: userData.user?.id },
        { onConflict: "user_id,category_id,month" }
      );
    }
    setSaving(false);
    setOpen(false);
    refreshAll();
  }

  async function handleDelete(b: Budget) {
    if (!confirm(t("budget.deleteConfirm"))) return;
    await supabase.from("budgets").delete().eq("id", b.id);
    refreshAll();
  }

  const availableCategories = expenseCategories.filter(
    (c) => editing || !monthBudgets.some((b) => b.category_id === c.id)
  );

  return (
    <div>
      <TopBar title={t("budget.title")} subtitle={t("budget.subtitle")} />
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
          <button onClick={openCreate} className="btn-primary">
            <Plus className="h-4 w-4" /> {t("budget.set")}
          </button>
        </div>

        {monthBudgets.length > 0 && (
          <div className="panel mb-5 p-5">
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="text-ink50">{t("budget.totalThisMonth")}</span>
              <span className="tabular text-paper">
                {formatCurrency(totalSpent, currency)} / {formatCurrency(totalBudget, currency)}
              </span>
            </div>
            <ProgressBar percent={percentage(totalSpent, totalBudget)} tone={totalSpent > totalBudget ? "red" : "brass"} />
          </div>
        )}

        {rows.length === 0 ? (
          <EmptyState
            title={t("budget.emptyTitle")}
            description={t("budget.emptyDesc")}
            action={
              <button onClick={openCreate} className="btn-primary">
                <Plus className="h-4 w-4" /> {t("budget.addFirst")}
              </button>
            }
          />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {rows.map(({ budget, category, spent, pct }) => (
              <div key={budget.id} className="panel group p-5">
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: category?.color }} />
                    <p className="text-sm font-medium text-paper">{category?.name}</p>
                  </div>
                  <div className="flex gap-1 lg:hidden lg:group-hover:flex">
                    <button onClick={() => openEdit(budget)} className="btn-ghost !p-1.5">
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button onClick={() => handleDelete(budget)} className="btn-ghost !p-1.5 hover:!text-signal-red">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <div className="mb-2 flex items-baseline justify-between">
                  <span className={cn("tabular text-lg font-semibold", pct >= 100 ? "text-signal-red" : "text-paper")}>
                    {formatCurrency(spent, currency)}
                  </span>
                  <span className="tabular text-xs text-ink50">/ {formatCurrency(budget.amount, currency)}</span>
                </div>
                <ProgressBar percent={pct} tone={pct >= 100 ? "red" : pct >= 80 ? "brass" : "green"} />
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? t("budget.edit") : t("budget.set")}>
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="label-caption mb-1.5 block">{t("budget.category")}</label>
            <select
              required
              disabled={!!editing}
              value={form.category_id}
              onChange={(e) => setForm({ ...form, category_id: e.target.value })}
              className="input-field disabled:opacity-60"
            >
              {availableCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-caption mb-1.5 block">
              {t("budget.amountFor")} ({monthLabel(currentMonth, locale)})
            </label>
            <input
              type="number"
              required
              min={0}
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              className="input-field tabular"
              placeholder="0"
            />
          </div>
          <button type="submit" disabled={saving} className="btn-primary w-full">
            {saving ? t("common.saving") : t("common.save")}
          </button>
        </form>
      </Modal>
    </div>
  );
}