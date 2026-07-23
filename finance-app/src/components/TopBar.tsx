"use client";

import LanguageToggle from "@/components/LanguageToggle";
import MobileMoreMenu from "@/components/MobileMoreMenu";

export default function TopBar({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <header className="flex h-16 items-center justify-between border-b border-line px-4 sm:px-6 lg:px-8">
      <div>
        <h1 className="font-display text-lg text-paper sm:text-xl">{title}</h1>
        {subtitle && <p className="text-xs text-ink50">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-1 lg:hidden">
        <LanguageToggle className="mr-1" />
        <MobileMoreMenu />
      </div>
    </header>
  );
}