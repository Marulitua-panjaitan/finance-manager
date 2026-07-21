"use client";

import { useState } from "react";
import TopBar from "@/components/TopBar";
import { useAppData } from "@/lib/data-provider";
import { createClient } from "@/lib/supabase/client";
import Modal from "@/components/Modal";
import { EmptyState } from "@/components/ui";
import { formatCurrency, cn } from "@/lib/utils";
import { Plus, Landmark, Wallet, Smartphone, CreditCard, MoreHorizontal, Pencil, Archive } from "lucide-react";
import type { Account, AccountType } from "@/types";

const TYPE_ICON: Record<AccountType, typeof Landmark> = {
  bank: Landmark,
  cash: Wallet,
  ewallet: Smartphone,
  credit: CreditCard,
  other: Wallet,
};

const TYPE_LABEL: Record<AccountType, string> = {
  bank: "Bank",
  cash: "Tunai",
  ewallet: "E-Wallet",
  credit: "Kartu Kredit",
  other: "Lainnya",
};

const COLORS = ["#C08A3E", "#4E9A6B", "#B5533C", "#6C8EBF", "#8E6CBF", "#BF6C9E"];

export default function AccountsPage() {
  const { accounts, profile, accountBalance, refreshAll } = useAppData();
  const supabase = createClient();
  const currency = profile?.currency || "IDR";

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Account | null>(null);
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", type: "bank" as AccountType, starting_balance: "0", color: COLORS[0] });
  const [saving, setSaving] = useState(false);

  function openCreate() {
    setEditing(null);
    setForm({ name: "", type: "bank", starting_balance: "0", color: COLORS[0] });
    setOpen(true);
  }

  function openEdit(a: Account) {
    setEditing(a);
    setForm({ name: a.name, type: a.type, starting_balance: String(a.starting_balance), color: a.color });
    setOpen(true);
    setMenuFor(null);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const { data: userData } = await supabase.auth.getUser();
    const payload = {
      name: form.name,
      type: form.type,
      starting_balance: Number(form.starting_balance) || 0,
      color: form.color,
    };

    if (editing) {
      await supabase.from("accounts").update(payload).eq("id", editing.id);
    } else {
      await supabase.from("accounts").insert({ ...payload, user_id: userData.user?.id });
    }
    setSaving(false);
    setOpen(false);
    refreshAll();
  }

  async function handleArchive(a: Account) {
    setMenuFor(null);
    if (!confirm(`Arsipkan akun "${a.name}"? Riwayat transaksi tetap tersimpan.`)) return;
    await supabase.from("accounts").update({ is_archived: true }).eq("id", a.id);
    refreshAll();
  }

  return (
    <div>
      <TopBar title="Akun" subtitle="Kelola semua rekening, tunai, dan e-wallet Anda" />
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="mb-5 flex justify-end">
          <button onClick={openCreate} className="btn-primary">
            <Plus className="h-4 w-4" /> Tambah akun
          </button>
        </div>

        {accounts.length === 0 ? (
          <EmptyState
            title="Belum ada akun"
            description="Tambahkan rekening bank, dompet tunai, atau e-wallet untuk mulai mencatat arus kas."
            action={
              <button onClick={openCreate} className="btn-primary">
                <Plus className="h-4 w-4" /> Tambah akun pertama
              </button>
            }
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {accounts.map((a) => {
              const Icon = TYPE_ICON[a.type];
              const balance = accountBalance(a.id);
              return (
                <div key={a.id} className="panel relative p-5">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className="flex h-10 w-10 items-center justify-center rounded-card"
                        style={{ backgroundColor: `${a.color}22`, color: a.color }}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-paper">{a.name}</p>
                        <p className="label-caption">{TYPE_LABEL[a.type]}</p>
                      </div>
                    </div>
                    <div className="relative">
                      <button onClick={() => setMenuFor(menuFor === a.id ? null : a.id)} className="btn-ghost !p-1.5">
                        <MoreHorizontal className="h-4 w-4" />
                      </button>
                      {menuFor === a.id && (
                        <div className="absolute right-0 top-9 z-10 w-40 overflow-hidden rounded-card border border-line bg-surface shadow-panel">
                          <button
                            onClick={() => openEdit(a)}
                            className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-paper hover:bg-surface-hover"
                          >
                            <Pencil className="h-3.5 w-3.5" /> Ubah
                          </button>
                          <button
                            onClick={() => handleArchive(a)}
                            className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-signal-red hover:bg-surface-hover"
                          >
                            <Archive className="h-3.5 w-3.5" /> Arsipkan
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                  <p className={cn("tabular mt-5 text-2xl font-semibold", balance < 0 ? "text-signal-red" : "text-paper")}>
                    {formatCurrency(balance, currency)}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? "Ubah akun" : "Tambah akun"}>
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="label-caption mb-1.5 block">Nama akun</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="input-field"
              placeholder="cth. BCA, Dompet, GoPay"
            />
          </div>
          <div>
            <label className="label-caption mb-1.5 block">Jenis</label>
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value as AccountType })}
              className="input-field"
            >
              {Object.entries(TYPE_LABEL).map(([val, lab]) => (
                <option key={val} value={val}>
                  {lab}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-caption mb-1.5 block">Saldo awal</label>
            <input
              type="number"
              value={form.starting_balance}
              onChange={(e) => setForm({ ...form, starting_balance: e.target.value })}
              className="input-field tabular"
            />
          </div>
          <div>
            <label className="label-caption mb-2 block">Warna</label>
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
            {saving ? "Menyimpan..." : editing ? "Simpan perubahan" : "Tambah akun"}
          </button>
        </form>
      </Modal>
    </div>
  );
}
