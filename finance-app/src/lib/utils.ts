import { clsx, type ClassValue } from "clsx";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatCurrency(value: number, currency: string = "IDR") {
  try {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(value || 0);
  } catch {
    return `Rp${Math.round(value).toLocaleString("id-ID")}`;
  }
}

export function formatNumber(value: number) {
  return new Intl.NumberFormat("id-ID").format(value || 0);
}

export function formatDate(dateStr: string, opts: Intl.DateTimeFormatOptions = {}, locale: string = "id-ID") {
  const d = new Date(dateStr);
  return d.toLocaleDateString(locale, {
    day: "2-digit",
    month: "short",
    year: "numeric",
    ...opts,
  });
}

export function monthKey(date: Date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}-01`;
}

export function monthLabel(monthISO: string, locale: string = "id-ID") {
  const d = new Date(monthISO);
  return d.toLocaleDateString(locale, { month: "long", year: "numeric" });
}

export function localeFor(lang: "id" | "en") {
  return lang === "en" ? "en-US" : "id-ID";
}

export function startOfMonth(date: Date = new Date()) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export function endOfMonth(date: Date = new Date()) {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0);
}

export function daysBetween(a: Date, b: Date) {
  const ms = Math.abs(b.getTime() - a.getTime());
  return Math.ceil(ms / (1000 * 60 * 60 * 24));
}

export function percentage(part: number, whole: number) {
  if (!whole) return 0;
  return Math.min(100, Math.max(0, Math.round((part / whole) * 100)));
}
