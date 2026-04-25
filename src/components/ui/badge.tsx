import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type BadgeProps = {
  children: ReactNode;
  tone?: "default" | "success" | "warning" | "danger" | "info";
  className?: string;
};

const toneClasses: Record<NonNullable<BadgeProps["tone"]>, string> = {
  default: "border-white/12 bg-white/[0.035] text-foreground/72",
  success: "border-emerald-200/20 bg-emerald-200/[0.06] text-emerald-100",
  warning: "border-white/18 bg-white/[0.035] text-[var(--tenant-accent-strong)]",
  danger: "border-rose-200/20 bg-rose-200/[0.06] text-rose-100",
  info: "border-white/14 bg-white/[0.035] text-white/68",
};

export function Badge({ children, tone = "default", className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em]",
        toneClasses[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
