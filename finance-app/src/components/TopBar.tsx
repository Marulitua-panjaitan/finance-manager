"use client";

import { useRouter } from "next/navigation";
import { LogOut, Heart } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "@/lib/i18n";
import LanguageToggle from "@/components/LanguageToggle";

export default function TopBar({ title, subtitle }: { title: string; subtitle?: string }) {
  const router = useRouter();
  const supabase = createClient();
  const { t } = useLanguage();

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="flex h-16 items-center justify-between border-b border-line px-4 sm:px-6 lg:px-8">
      <div>
        <h1 className="font-display text-lg text-paper sm:text-xl">{title}</h1>
        {subtitle && <p className="text-xs text-ink50">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-1 lg:hidden">
        <LanguageToggle className="mr-1" />
        <a
          href="https://saweria.co/marulipanjaitan"
          target="_blank"
          rel="noopener noreferrer"
          className="btn-ghost !p-2 text-brass hover:!text-brass-light"
          aria-label={t("sidebar.supportDeveloper")}
        >
          <Heart className="h-5 w-5" />
        </a>
        <button onClick={handleLogout} className="btn-ghost !p-2" aria-label={t("common.logout")}>
          <LogOut className="h-5 w-5" />
        </button>
      </div>
    </header>
  );
}
