"use client";

import TopBar from "@/components/TopBar";
import { useLanguage } from "@/lib/i18n";
import { Heart, Wallet, PiggyBank, Target, BarChart3, FileDown, Smartphone } from "lucide-react";

const FEATURES = [
  { key: "about.feature.multiAccount", icon: Wallet },
  { key: "about.feature.budget", icon: PiggyBank },
  { key: "about.feature.goals", icon: Target },
  { key: "about.feature.charts", icon: BarChart3 },
  { key: "about.feature.pdf", icon: FileDown },
  { key: "about.feature.pwa", icon: Smartphone },
] as const;

const STACK = ["Next.js", "Supabase", "Tailwind CSS", "Chart.js", "jsPDF"];

export default function AboutContent() {
  const { t } = useLanguage();

  return (
    <div>
      <TopBar title={t("nav.about")} />
      <div className="space-y-5 p-4 sm:p-6 lg:p-8">
        <div className="panel p-6 sm:p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-card border border-line bg-surface">
            <span className="font-display text-2xl text-brass">D</span>
          </div>
          <h1 className="mt-4 font-display text-2xl text-paper">{t("about.title")}</h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-ink50">{t("about.tagline")}</p>
        </div>

        <div className="panel p-5 sm:p-6">
          <p className="label-caption mb-2">{t("about.whatTitle")}</p>
          <p className="text-sm leading-relaxed text-paper">{t("about.whatBody")}</p>
        </div>

        <div className="panel p-5 sm:p-6">
          <p className="label-caption mb-4">{t("about.featuresTitle")}</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {FEATURES.map(({ key, icon: Icon }) => (
              <div key={key} className="flex items-center gap-3 rounded-card border border-line px-3 py-2.5">
                <Icon className="h-4 w-4 shrink-0 text-brass" />
                <span className="text-sm text-paper">{t(key)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="panel p-5 sm:p-6">
          <p className="label-caption mb-3">{t("about.stackTitle")}</p>
          <div className="flex flex-wrap gap-2">
            {STACK.map((s) => (
              <span key={s} className="tabular rounded-full border border-line bg-ink-700 px-3 py-1 text-xs text-ink50">
                {s}
              </span>
            ))}
          </div>
        </div>

        <div className="panel border-brass/30 p-5 sm:p-6">
          <div className="mb-2 flex items-center gap-2">
            <Heart className="h-4 w-4 text-brass" />
            <p className="label-caption">{t("about.supportTitle")}</p>
          </div>
          <p className="mb-4 text-sm text-ink50">{t("about.supportBody")}</p>
          <a
            href="https://saweria.co/marulipanjaitan"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary inline-flex"
          >
            <Heart className="h-4 w-4" /> {t("about.supportButton")}
          </a>
        </div>

        <p className="text-center text-xs text-ink50">
          {t("about.versionLabel")} 1.0.0 · DuitGue
        </p>
      </div>
    </div>
  );
}
