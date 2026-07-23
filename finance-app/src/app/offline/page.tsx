"use client";

import { WifiOff, RotateCw } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import LanguageToggle from "@/components/LanguageToggle";

export default function OfflinePage() {
  const { t } = useLanguage();

  return (
    <main className="blueprint-bg min-h-screen flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-card border border-line bg-surface">
              <span className="font-display text-lg text-brass">D</span>
            </div>
            <div>
              <p className="font-display text-lg leading-none text-paper">DuitGue</p>
              <p className="label-caption">Personal Finance</p>
            </div>
          </div>
          <LanguageToggle />
        </div>

        <div className="panel p-6 sm:p-7 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-signal-redSoft">
            <WifiOff className="h-6 w-6 text-signal-red" />
          </div>
          <h1 className="mt-4 font-display text-xl text-paper">{t("offline.pageTitle")}</h1>
          <p className="mt-2 text-sm text-ink50">{t("offline.pageDesc")}</p>

          <button onClick={() => window.location.reload()} className="btn-primary mt-6 w-full">
            <RotateCw className="h-4 w-4" />
            {t("offline.retry")}
          </button>

          <p className="mt-4 text-xs text-ink50">{t("offline.cachedNote")}</p>
        </div>
      </div>
    </main>
  );
}