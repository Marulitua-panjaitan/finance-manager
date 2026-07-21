import { LayoutDashboard, Wallet, ArrowLeftRight, PiggyBank, Target, FileText, Settings } from "lucide-react";

export const NAV_ITEMS = [
  { href: "/dashboard", label: "Ringkasan", icon: LayoutDashboard },
  { href: "/accounts", label: "Akun", icon: Wallet },
  { href: "/transactions", label: "Transaksi", icon: ArrowLeftRight },
  { href: "/budget", label: "Budget", icon: PiggyBank },
  { href: "/goals", label: "Target", icon: Target },
  { href: "/reports", label: "Laporan", icon: FileText },
  { href: "/settings", label: "Pengaturan", icon: Settings },
] as const;

// Mobile bottom bar keeps the 5 most-used destinations
export const MOBILE_NAV_ITEMS = [
  NAV_ITEMS[0],
  NAV_ITEMS[1],
  NAV_ITEMS[2],
  NAV_ITEMS[3],
  NAV_ITEMS[4],
] as const;
