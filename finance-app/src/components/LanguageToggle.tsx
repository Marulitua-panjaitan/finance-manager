"use client";

import { useLanguage } from "@/lib/i18n";

export default function LanguageToggle({ className = "" }: { className?: string }) {
  const { lang, toggle } = useLanguage();

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Switch language"
      className={`inline-flex items-center gap-1 rounded-card border border-line bg-ink-700 px-2 py-1 text-xs font-semibold ${className}`}
    >
      <span className={lang === "id" ? "text-brass" : "text-ink50"}>ID</span>
      <span className="text-ink50">/</span>
      <span className={lang === "en" ? "text-brass" : "text-ink50"}>EN</span>
    </button>
  );
}
