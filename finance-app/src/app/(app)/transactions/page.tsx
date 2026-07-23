"use client";

import { useMemo, useState } from "react";
import TopBar from "@/components/TopBar";
import { useAppData } from "@/lib/data-provider";
import { createClient } from "@/lib/supabase/client";
import Modal from "@/components/Modal";
import { EmptyState } from "@/components/ui";
import { formatCurrency, formatDate, cn, localeFor } from "@/lib/utils";
import { Plus, Trash2, Pencil, ArrowDownCircle, ArrowUpCircle, ArrowLeftRight } from "lucide-react";
import type { Transaction, TransactionType } from "@/types";
import { useLanguage } from "@/lib/i18n";

export default function TransactionsPage() {
  const { transactions, accounts, categories, profile, refreshAll } = useAppData();
  const supabase = createClient();
  const { t, lang } = useLanguage();
  const locale = localeFor(lang);
  const currency = profile?.currency || "IDR";

  const [filterAccount, setFilterAccount] = useState("all");
  const [filterType, setFilterType] = useState<"all" | TransactionType>("all");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [saving, setSaving] = useState(false);

  const emptyForm = {
    type: "expense" as TransactionType,
    account_id: accounts[0]?.id || "",
    category_id: "",
    amount: "",
    note: "",
    occurred_at: new Date().toISOString().slice(0, 10),
    transfer_account_id: "",
  };
  const [form, setForm] = useState(emptyForm);

  const filtered = useMemo(() => {
    return transactions.filter((t) => {
      if (filterAccount !== "all" && t.account_id !== filterAccount) return false;
      if (filterType !== "all" && t.type !== filterType) return false;
      return true;
    });
  }, [transactions, filterAccount, filterType]);

  const grouped = useMemo(() => {
    const map = new Map<string, Transaction[]>();
    for (const t of filtered) {
      const key = t.occurred_at;
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(t);
    }
    return Array.from(map.entries()).sort((a, b) => (a[0] < b[0] ? 1 : -1));
  }, [filtered]);

  function openCreate() {
    setEditing(null);
    setForm({ ...emptyForm, account_id: accounts[0]?.id || "" });
    setOpen(true);
  }

  function openEdit(tx: Transaction) {
    setEditing(tx);
    setForm({
      type: tx.type,
      account_id: tx.account_id,
      category_id: tx.category_id || "",
      amount: String(tx.amount),
      note: tx.note || "",
      occurred_at: tx.occurred_at,
      transfer_account_id: tx.transfer_account_id || "",
    });
    setOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const { data: userData } = await supabase.auth.getUser();
    const payload = {
      type: form.type,
      account_id: form.account_id,
      category_id: form.type === "transfer" ? null : form.category_id || null,
      amount: Number(form.amount) || 0,
      note: form.note || null,
      occurred_at: form.occurred_at,
      transfer_account_id: form.type === "transfer" ? form.transfer_account_id || null : null,
    };

    if (editing) {
      await supabase.from("transactions").update(payload).eq("id", editing.id);
    } else {
      await supabase.from("transactions").insert({ ...payload, user_id: userData.user?.id });
    }
    setSaving(false);
    setOpen(false);
    refreshAll();
  }

  async function handleDelete(tx: Transaction) {
    if (!confirm(t("tx.deleteConfirm"))) return;
    await supabase.from("transactions").delete().eq("id", tx.id);
    refreshAll();
  }

  const relevantCategories = categories.filter((c) => c.kind === (form.type === "income" ? "income" : "expense"));

  return (
    <div>
      <TopBar title={t("tx.title")} subtitle={t("tx.subtitle")} />
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="mb-5 flex flex-wrap items-center gap-2">
          <select value={filterAccount} onChange={(e) => setFilterAccount(e.target.value)} className="input-field !w-auto text-sm">
            <option value="all">{t("common.allAccounts")}</option>
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
          <select value={filterType} onChange={(e) => setFilterType(e.target.value as any)} className="input-field !w-auto text-sm">
            <option value="all">{t("common.allTypes")}</option>
            <option value="income">{t("tx.income")}</option>
            <option value="expense">{t("tx.expense")}</option>
            <option value="transfer">{t("tx.transfer")}</option>
          </select>
          <button onClick={openCreate} className="btn-primary ml-auto">
            <Plus className="h-4 w-4" /> {t("tx.add")}
          </button>
        </div>

        {accounts.length === 0 ? (
          <EmptyState title={t("tx.needAccountsTitle")} description={t("tx.needAccountsDesc")} />
        ) : filtered.length === 0 ? (
          <EmptyState title={t("tx.emptyTitle")} description={t("tx.emptyDesc")} />
        ) : (
          <div className="space-y-5">
            {grouped.map(([date, txs]) => (
              <div key={date}>
                <p className="label-caption mb-2">{formatDate(date, { weekday: "long" }, locale)}</p>
                <div className="panel divide-y divide-line">
                  {txs.map((tx) => {
                    const cat = categories.find((c) => c.id === tx.category_id);
                    const account = accounts.find((a) => a.id === tx.account_id);
                    const transferAccount = accounts.find((a) => a.id === tx.transfer_account_id);
                    const Icon = tx.type === "income" ? ArrowUpCircle : tx.type === "expense" ? ArrowDownCircle : ArrowLeftRight;
                    const iconColor = tx.type === "income" ? "text-signal-green" : tx.type === "expense" ? "text-signal-red" : "text-brass";
                    return (
                      <div key={tx.id} className="group flex items-center gap-3 px-4 py-3">
                        <Icon className={cn("h-5 w-5 shrink-0", iconColor)} />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm text-paper">
                            {tx.type === "transfer" ? `${t("tx.transferTo")} ${transferAccount?.name || "-"}` : cat?.name || t("common.noCategory")}
                          </p>
                          <p className="truncate text-xs text-ink50">
                            {account?.name}
                            {tx.note ? ` · ${tx.note}` : ""}
                          </p>
                        </div>
                        <p className={cn("tabular text-sm font-semibold", iconColor)}>
                          {tx.type === "income" ? "+" : tx.type === "expense" ? "-" : ""}
                          {formatCurrency(tx.amount, currency)}
                        </p>
                        <div className="flex gap-1 lg:hidden lg:group-hover:flex">
                          <button onClick={() => openEdit(tx)} className="btn-ghost !p-1.5">
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button onClick={() => handleDelete(tx)} className="btn-ghost !p-1.5 hover:!text-signal-red">
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? t("tx.edit") : t("tx.addModal")}>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-3 gap-2">
            {(["expense", "income", "transfer"] as TransactionType[]).map((tp) => (
              <button
                type="button"
                key={tp}
                onClick={() => setForm({ ...form, type: tp, category_id: "" })}
                className={cn(
                  "rounded-card border px-2 py-2 text-sm font-medium transition-colors",
                  form.type === tp ? "border-brass bg-brass/10 text-brass" : "border-line text-ink50 hover:text-paper"
                )}
              >
                {tp === "expense" ? t("tx.expense") : tp === "income" ? t("tx.income") : t("tx.transfer")}
              </button>
            ))}
          </div>

          <div>
            <label className="label-caption mb-1.5 block">{t("common.amount")}</label>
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

          <div>
            <label className="label-caption mb-1.5 block">{form.type === "transfer" ? t("tx.fromAccount") : t("common.account")}</label>
            <select
              required
              value={form.account_id}
              onChange={(e) => setForm({ ...form, account_id: e.target.value })}
              className="input-field"
            >
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>

          {form.type === "transfer" ? (
            <div>
              <label className="label-caption mb-1.5 block">{t("tx.toAccount")}</label>
              <select
                required
                value={form.transfer_account_id}
                onChange={(e) => setForm({ ...form, transfer_account_id: e.target.value })}
                className="input-field"
              >
                <option value="">{t("tx.chooseAccount")}</option>
                {accounts.filter((a) => a.id !== form.account_id).map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div>
              <label className="label-caption mb-1.5 block">{t("common.category")}</label>
              <select
                value={form.category_id}
                onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                className="input-field"
              >
                <option value="">{t("common.noCategory")}</option>
                {relevantCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="label-caption mb-1.5 block">{t("common.date")}</label>
            <input
              type="date"
              required
              value={form.occurred_at}
              onChange={(e) => setForm({ ...form, occurred_at: e.target.value })}
              className="input-field"
            />
          </div>

          <div>
            <label className="label-caption mb-1.5 block">{t("common.noteOptional")}</label>
            <input
              value={form.note}
              onChange={(e) => setForm({ ...form, note: e.target.value })}
              className="input-field"
              placeholder="cth. Makan siang bersama tim"
            />
          </div>

          <button type="submit" disabled={saving} className="btn-primary w-full">
            {saving ? t("common.saving") : editing ? t("common.save") : t("tx.addModal")}
          </button>
        </form>
      </Modal>
    </div>
  );
}