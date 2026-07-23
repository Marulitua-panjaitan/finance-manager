import { LayoutDashboard, Wallet, ArrowLeftRight, PiggyBank, Target, FileText, Settings } from "lucide-react";
import type { TranslationKey } from "@/lib/i18n";

export const NAV_ITEMS: { href: string; labelKey: TranslationKey; icon: typeof LayoutDashboard }[] = [
  { href: "/dashboard", labelKey: "nav.dashboard", icon: LayoutDashboard },
  { href: "/accounts", labelKey: "nav.accounts", icon: Wallet },
  { href: "/transactions", labelKey: "nav.transactions", icon: ArrowLeftRight },
  { href: "/budget", labelKey: "nav.budget", icon: PiggyBank },
  { href: "/goals", labelKey: "nav.goals", icon: Target },
  { href: "/reports", labelKey: "nav.reports", icon: FileText },
  { href: "/settings", labelKey: "nav.settings", icon: Settings },
];

// Mobile bottom bar keeps the 5 most-used destinations
export const MOBILE_NAV_ITEMS = [NAV_ITEMS[0], NAV_ITEMS[1], NAV_ITEMS[2], NAV_ITEMS[3], NAV_ITEMS[4]];
