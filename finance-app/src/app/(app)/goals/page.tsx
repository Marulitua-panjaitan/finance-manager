"use client";

import { useState } from "react";
import TopBar from "@/components/TopBar";
import { useAppData } from "@/lib/data-provider";
import { createClient } from "@/lib/supabase/client";
import Modal from "@/components/Modal";
import { EmptyState, ProgressBar } from "@/components/ui";
import { formatCurrency, formatDate, percentage, daysBetween, cn, localeFor } from "@/lib/utils";
import { Plus, PlusCircle, Pencil, Archive, Target as TargetIcon } from "lucide-react";
import type { SavingsGoal } from "@/types";
import { useLanguage } from "@/lib/i18n";

const COLORS = ["#4E9A6B", "#C08A3E", "#6C8EBF", "#8E6CBF", "#BF6C9E"];

export default function GoalsPage() {
  const { goals, profile, refreshAll } = useAppData();
  const supabase = createClient();
  const { t, lang } = useLanguage();
  const locale = localeFor(lang);
  const currency = profile?.currency || "IDR";

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<SavingsGoal | null>(null);
  const [form, setForm] = useState({ name: "", target_amount: "", target_date: "", color: COLORS[0] });
  const [saving, setSaving] = useState(false);

  const [contribFor, setContribFor] = useState<SavingsGoal | null>(null);
  const [contribAmount, setContribAmount] = useState("");
  const [contribSaving, setContribSaving] = useState(false);

  function openCreate() {
    setEditing(null);
    setForm({ name: "", target_amount: "", target_date: "", color: COLORS[0] });
    setOpen(true);
  }

  function openEdit(g: SavingsGoal) {
    setEditing(g);
    setForm({ name: g.name, target_amount: String(g.target_amount), target_date: g.target_date || "", color: g.color });
    setOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const { data: userData } = await supabase.auth.getUser();
    const payload = {
      name: form.name,
      target_amount: Number(form.target_amount) || 0,
      target_date: form.target_date || null,
      color: form.color,
    };

    if (editing) {
      await supabase.from("savings_goals").update(payload).eq("id", editing.id);
    } else {
      await supabase.from("savings_goals").insert({ ...payload, user_id: userData.user?.id });
    }
    setSaving(false);
    setOpen(false);
    refreshAll();
  }

  async function handleArchive(g: SavingsGoal) {
    if (!confirm(t("goals.archiveConfirm"))) return;
    await supabase.from("savings_goals").update({ is_archived: true }).eq("id", g.id);
    refreshAll();
  }

  async function handleContribute(e: React.FormEvent) {
    e.preventDefault();
    if (!contribFor) return;
    setContribSaving(true);
    const { data: userData } = await supabase.auth.getUser();
    await supabase.from("goal_contributions").insert({
      goal_id: contribFor.id,
      user_id: userData.user?.id,
      amount: Number(contribAmount) || 0,
      occurred_at: new Date().toISOString().slice(0, 10),
    });
    setContribSaving(false);
    setContribFor(null);
    setContribAmount("");
    refreshAll();
  }

  return (
    <div>
      <TopBar title={t("goals.title")} subtitle={t("goals.subtitle")} />
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="mb-5 flex justify-end">
          <button onClick={openCreate} className="btn-primary">
            <Plus className="h-4 w-4" /> {t("goals.create")}
          </button>
        </div>

        {goals.length === 0 ? (
          <EmptyState
            title={t("goals.emptyTitle")}
            description={t("goals.emptyDesc")}
            action={
              <button onClick={openCreate} className="btn-primary">
                <Plus className="h-4 w-4" /> {t("goals.createFirst")}
              </button>
            }
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {goals.map((g) => {
              const pct = percentage(g.current_amount, g.target_amount);
              const daysLeft = g.target_date ? daysBetween(new Date(), new Date(g.target_date)) : null;
              const reached = g.current_amount >= g.target_amount;
              return (
                <div key={g.id} className="panel p-5">
                  <div className="mb-3 flex items-start justify-between">
                    <div className="flex items-center gap-2.5">
                      <div
                        className="flex h-9 w-9 items-center justify-center rounded-card"
                        style={{ backgroundColor: `${g.color}22`, color: g.color }}
                      >
                        <TargetIcon className="h-4.5 w-4.5" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-paper">{g.name}</p>
                        {g.target_date && (
                          <p className="label-caption">
                            {reached ? t("goals.reached") : daysLeft && daysLeft > 0 ? `${daysLeft} ${t("goals.daysLeft")}` : t("goals.pastDue")}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <button onClick={() => openEdit(g)} className="btn-ghost !p-1.5">
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button onClick={() => handleArchive(g)} className="btn-ghost !p-1.5 hover:!text-signal-red">
                        <Archive className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="mb-2 flex items-baseline justify-between">
                    <span className="tabular text-xl font-semibold text-paper">{formatCurrency(g.current_amount, currency)}</span>
                    <span className="tabular text-xs text-ink50">/ {formatCurrency(g.target_amount, currency)}</span>
                  </div>
                  <ProgressBar percent={pct} tone={reached ? "green" : "brass"} />
                  <p className="tabular mt-1.5 text-xs text-ink50">{pct}% {t("goals.progressOf")}</p>

                  {g.target_date && (
                    <p className="mt-2 text-xs text-ink50">{t("goals.target")}: {formatDate(g.target_date, {}, locale)}</p>
                  )}

                  <button
                    onClick={() => {
                      setContribFor(g);
                      setContribAmount("");
                    }}
                    className="btn-secondary mt-4 w-full"
                  >
                    <PlusCircle className="h-4 w-4" /> {t("goals.addSavings")}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? t("goals.edit") : t("goals.createModal")}>
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="label-caption mb-1.5 block">{t("goals.name")}</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="input-field"
              placeholder={t("goals.namePlaceholder")}
            />
          </div>
          <div>
            <label className="label-caption mb-1.5 block">{t("goals.targetAmount")}</label>
            <input
              type="number"
              required
              min={1}
              value={form.target_amount}
              onChange={(e) => setForm({ ...form, target_amount: e.target.value })}
              className="input-field tabular"
              placeholder="0"
            />
          </div>
          <div>
            <label className="label-caption mb-1.5 block">{t("goals.targetDate")}</label>
            <input
              type="date"
              value={form.target_date}
              onChange={(e) => setForm({ ...form, target_date: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-caption mb-2 block">{t("common.color")}</label>
            <div className="flex gap-2">
              {COLORS.map((c) => (
                <button
                  type="button"
                  key={c}
                  onClick={() => setForm({ ...form, color: c })}
                  className={cn("h-7 w-7 rounded-full border-2", form.color === c ? "border-paper" : "border-transparent")}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
          <button type="submit" disabled={saving} className="btn-primary w-full">
            {saving ? t("common.saving") : editing ? t("common.save") : t("goals.create")}
          </button>
        </form>
      </Modal>

      <Modal open={!!contribFor} onClose={() => setContribFor(null)} title={`${t("goals.contributeTitle")} — ${contribFor?.name || ""}`}>
        <form onSubmit={handleContribute} className="space-y-4">
          <div>
            <label className="label-caption mb-1.5 block">{t("common.amount")}</label>
            <input
              type="number"
              required
              min={1}
              value={contribAmount}
              onChange={(e) => setContribAmount(e.target.value)}
              className="input-field tabular"
              placeholder="0"
              autoFocus
            />
          </div>
          <button type="submit" disabled={contribSaving} className="btn-primary w-full">
            {contribSaving ? t("common.saving") : t("common.add")}
          </button>
        </form>
      </Modal>
    </div>
  );
}
