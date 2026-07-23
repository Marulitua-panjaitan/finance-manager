"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { NAV_ITEMS } from "@/lib/nav";
import { cn } from "@/lib/utils";
import { LogOut, Heart, Info } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useAppData } from "@/lib/data-provider";
import { useLanguage } from "@/lib/i18n";
import LanguageToggle from "@/components/LanguageToggle";

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();
  const { profile } = useAppData();
  const { t } = useLanguage();

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:border-r lg:border-line lg:bg-surface/40 lg:fixed lg:inset-y-0">
      <div className="flex h-16 items-center gap-3 border-b border-line px-6">
        <div className="flex h-9 w-9 items-center justify-center rounded-card border border-line bg-surface">
          <span className="font-display text-base text-brass">D</span>
        </div>
        <div>
          <p className="font-display text-base leading-none text-paper">DuitGue</p>
          <p className="label-caption mt-0.5">{t("sidebar.tagline")}</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-5">
        {NAV_ITEMS.map((item) => {
          const active = pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-card px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-brass/10 text-brass border border-brass/30"
                  : "text-ink50 border border-transparent hover:bg-surface-hover hover:text-paper"
              )}
            >
              <Icon className="h-4 w-4" />
              {t(item.labelKey)}
            </Link>
          );
        })}

        <Link
          href="/about"
          className={cn(
            "flex items-center gap-3 rounded-card px-3 py-2.5 text-sm font-medium transition-colors",
            pathname.startsWith("/about")
              ? "bg-brass/10 text-brass border border-brass/30"
              : "text-ink50 border border-transparent hover:bg-surface-hover hover:text-paper"
          )}
        >
          <Info className="h-4 w-4" />
          {t("nav.about")}
        </Link>
      </nav>

      <div className="border-t border-line p-3">
        <div className="mb-2 flex items-center gap-2.5 rounded-card px-3 py-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brass/15 text-xs font-semibold text-brass">
            {(profile?.full_name || t("common.user")).slice(0, 1).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm text-paper">{profile?.full_name || t("common.user")}</p>
            <p className="text-xs text-ink50">{profile?.currency || "IDR"}</p>
          </div>
        </div>

        <div className="mb-2 flex items-center justify-between rounded-card px-3 py-1.5">
          <span className="label-caption">{t("sidebar.language")}</span>
          <LanguageToggle />
        </div>

        <a
          href="https://saweria.co/marulipanjaitan"
          target="_blank"
          rel="noopener noreferrer"
          className="btn-ghost w-full justify-start text-brass hover:!text-brass-light mb-1"
        >
          <Heart className="h-4 w-4" />
          {t("sidebar.supportDeveloper")}
        </a>

        <button onClick={handleLogout} className="btn-ghost w-full justify-start">
          <LogOut className="h-4 w-4" />
          {t("common.logout")}
        </button>
      </div>
    </aside>
  );
}
