"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import TopBar from "@/components/TopBar";
import { useAppData } from "@/lib/data-provider";
import { createClient } from "@/lib/supabase/client";
import Modal from "@/components/Modal";
import { cn } from "@/lib/utils";
import { Plus, Trash2, LogOut, Download, Heart, Info } from "lucide-react";
import type { CategoryKind } from "@/types";
import { useLanguage } from "@/lib/i18n";
import LanguageToggle from "@/components/LanguageToggle";

const CURRENCIES = ["IDR", "USD", "SGD", "MYR", "EUR"];
const COLORS = ["#C08A3E", "#4E9A6B", "#B5533C", "#6C8EBF", "#8E6CBF"];

export default function SettingsPage() {
  const { profile, categories, refreshAll } = useAppData();
  const supabase = createClient();
  const router = useRouter();
  const { t } = useLanguage();

  const [fullName, setFullName] = useState(profile?.full_name || "");
  const [currency, setCurrency] = useState(profile?.currency || "IDR");
  const [savingProfile, setSavingProfile] = useState(false);

  const [open, setOpen] = useState(false);
  const [catForm, setCatForm] = useState({ name: "", kind: "expense" as CategoryKind, color: COLORS[0] });
  const [savingCat, setSavingCat] = useState(false);
  const [seeding, setSeeding] = useState(false);

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    const { data: userData } = await supabase.auth.getUser();
    await supabase.from("profiles").upsert({ id: userData.user?.id, full_name: fullName, currency });
    setSavingProfile(false);
    refreshAll();
  }

  async function handleAddCategory(e: React.FormEvent) {
    e.preventDefault();
    setSavingCat(true);
    const { data: userData } = await supabase.auth.getUser();
    await supabase.from("categories").insert({ ...catForm, user_id: userData.user?.id });
    setSavingCat(false);
    setOpen(false);
    setCatForm({ name: "", kind: "expense", color: COLORS[0] });
    refreshAll();
  }

  async function handleDeleteCategory(id: string) {
    if (!confirm(t("settings.deleteCategoryConfirm"))) return;
    await supabase.from("categories").delete().eq("id", id);
    refreshAll();
  }

  async function handleLoadDefaults() {
    setSeeding(true);
    const { data: userData } = await supabase.auth.getUser();
    if (userData.user) {
      await supabase.rpc("seed_default_categories", { p_user_id: userData.user.id });
    }
    setSeeding(false);
    refreshAll();
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <div>
      <TopBar title={t("settings.title")} subtitle={t("settings.subtitle")} />
      <div className="space-y-5 p-4 sm:p-6 lg:p-8">
        <div className="panel p-5 sm:p-6">
          <p className="label-caption mb-4">{t("settings.profile")}</p>
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div>
              <label className="label-caption mb-1.5 block">{t("settings.fullName")}</label>
              <input value={fullName} onChange={(e) => setFullName(e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="label-caption mb-1.5 block">{t("settings.currency")}</label>
              <select value={currency} onChange={(e) => setCurrency(e.target.value)} className="input-field">
                {CURRENCIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <button type="submit" disabled={savingProfile} className="btn-primary">
              {savingProfile ? t("common.saving") : t("settings.saveProfile")}
            </button>
          </form>
        </div>

        <div className="panel p-5 sm:p-6">
          <p className="label-caption mb-4">{t("settings.appearance")}</p>
          <div className="flex items-center justify-between rounded-card border border-line px-3 py-2.5">
            <span className="text-sm text-paper">{t("sidebar.language")}</span>
            <LanguageToggle />
          </div>
        </div>

        <div className="panel p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <p className="label-caption">{t("settings.categories")}</p>
            <button onClick={() => setOpen(true)} className="btn-secondary !py-1.5 !px-3 text-xs">
              <Plus className="h-3.5 w-3.5" /> {t("settings.addCategory")}
            </button>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {categories.map((c) => (
              <div key={c.id} className="flex items-center justify-between rounded-card border border-line px-3 py-2">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: c.color }} />
                  <span className="text-sm text-paper">{c.name}</span>
                  <span className="label-caption">{c.kind === "income" ? t("tx.income") : t("tx.expense")}</span>
                </div>
                <button onClick={() => handleDeleteCategory(c.id)} className="btn-ghost !p-1 hover:!text-signal-red">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>

          {categories.length === 0 && (
            <div className="mt-2 rounded-card border border-dashed border-line p-4 text-center">
              <p className="text-sm text-paper">{t("settings.noCategoriesTitle")}</p>
              <p className="mx-auto mt-1 max-w-sm text-xs text-ink50">{t("settings.noCategoriesDesc")}</p>
              <button onClick={handleLoadDefaults} disabled={seeding} className="btn-primary mt-3">
                {seeding ? t("settings.loadingDefaults") : t("settings.loadDefaults")}
              </button>
            </div>
          )}
        </div>

        <div className="panel p-5 sm:p-6">
          <p className="label-caption mb-2">{t("settings.appSection")}</p>
          <p className="mb-4 text-sm text-ink50">{t("settings.appDesc")}</p>
          <button
            onClick={() => alert(t("settings.installFallback"))}
            className="btn-secondary"
          >
            <Download className="h-4 w-4" /> {t("settings.installApp")}
          </button>
        </div>

        <Link href="/about" className="btn-secondary w-full sm:w-auto">
          <Info className="h-4 w-4" /> {t("settings.about")}
        </Link>

        <a
          href="https://saweria.co/marulipanjaitan"
          target="_blank"
          rel="noopener noreferrer"
          className="btn-secondary w-full sm:w-auto ml-0 sm:ml-3 text-brass"
        >
          <Heart className="h-4 w-4" /> {t("sidebar.supportDeveloper")}
        </a>

        <button onClick={handleLogout} className="btn-ghost text-signal-red">
          <LogOut className="h-4 w-4" /> {t("settings.logout")}
        </button>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={t("settings.addCategoryModal")}>
        <form onSubmit={handleAddCategory} className="space-y-4">
          <div>
            <label className="label-caption mb-1.5 block">{t("settings.categoryName")}</label>
            <input
              required
              value={catForm.name}
              onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
              className="input-field"
              placeholder={t("settings.categoryNamePlaceholder")}
            />
          </div>
          <div>
            <label className="label-caption mb-1.5 block">{t("settings.kind")}</label>
            <div className="grid grid-cols-2 gap-2">
              {(["expense", "income"] as CategoryKind[]).map((k) => (
                <button
                  type="button"
                  key={k}
                  onClick={() => setCatForm({ ...catForm, kind: k })}
                  className={cn(
                    "rounded-card border px-3 py-2 text-sm",
                    catForm.kind === k ? "border-brass bg-brass/10 text-brass" : "border-line text-ink50"
                  )}
                >
                  {k === "income" ? t("tx.income") : t("tx.expense")}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="label-caption mb-2 block">{t("common.color")}</label>
            <div className="flex gap-2">
              {COLORS.map((c) => (
                <button
                  type="button"
                  key={c}
                  onClick={() => setCatForm({ ...catForm, color: c })}
                  className={cn("h-7 w-7 rounded-full border-2", catForm.color === c ? "border-paper" : "border-transparent")}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
          <button type="submit" disabled={savingCat} className="btn-primary w-full">
            {savingCat ? t("common.saving") : t("settings.addCategory")}
          </button>
        </form>
      </Modal>
    </div>
  );
}