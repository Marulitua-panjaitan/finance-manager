import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

export function StatCard({
  label,
  value,
  icon: Icon,
  tone = "default",
  hint,
}: {
  label: string;
  value: string;
  icon?: LucideIcon;
  tone?: "default" | "green" | "red" | "brass";
  hint?: string;
}) {
  const toneColor =
    tone === "green" ? "text-signal-green" : tone === "red" ? "text-signal-red" : tone === "brass" ? "text-brass" : "text-paper";

  return (
    <div className="panel p-4 sm:p-5">
      <div className="flex items-center justify-between">
        <p className="label-caption">{label}</p>
        {Icon && <Icon className="h-4 w-4 text-ink50" />}
      </div>
      <p className={cn("tabular mt-2 text-xl font-semibold sm:text-2xl", toneColor)}>{value}</p>
      {hint && <p className="mt-1 text-xs text-ink50">{hint}</p>}
    </div>
  );
}

export function ProgressBar({
  percent,
  tone = "brass",
}: {
  percent: number;
  tone?: "brass" | "green" | "red";
}) {
  const barColor = tone === "green" ? "bg-signal-green" : tone === "red" ? "bg-signal-red" : "bg-brass";
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-ink-700">
      <div
        className={cn("h-full rounded-full transition-all duration-500", barColor)}
        style={{ width: `${Math.min(100, Math.max(0, percent))}%` }}
      />
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="panel flex flex-col items-center justify-center gap-3 border-dashed p-10 text-center">
      <p className="font-display text-base text-paper">{title}</p>
      <p className="max-w-xs text-sm text-ink50">{description}</p>
      {action}
    </div>
  );
}
