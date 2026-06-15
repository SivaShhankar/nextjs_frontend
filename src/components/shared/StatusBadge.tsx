"use client";
import { cn } from "@/lib/utils";

type Status =
  | "draft"
  | "submitted"
  | "under_review"
  | "approved"
  | "rejected"
  | "disbursed"
  | "cancelled";

interface StatusConfig {
  label:  string;
  cls:    string;
  dot:    string;
  pulse?: boolean;
}

const STATUS_CONFIG: Record<Status, StatusConfig> = {
  draft: {
    label: "Draft",
    cls:   "bg-slate-100 text-slate-600 border border-slate-200",
    dot:   "bg-slate-400",
  },
  submitted: {
    label: "Submitted",
    cls:   "bg-indigo-50 text-indigo-700 border border-indigo-100",
    dot:   "bg-indigo-500",
  },
  under_review: {
    label: "Under Review",
    cls:   "bg-amber-50 text-amber-700 border border-amber-100",
    dot:   "bg-amber-500",
    pulse: true,
  },
  approved: {
    label: "Approved",
    cls:   "bg-emerald-50 text-emerald-700 border border-emerald-100",
    dot:   "bg-emerald-500",
  },
  rejected: {
    label: "Rejected",
    cls:   "bg-rose-50 text-rose-700 border border-rose-100",
    dot:   "bg-rose-500",
  },
  disbursed: {
    label: "Disbursed",
    cls:   "bg-sky-50 text-sky-700 border border-sky-100",
    dot:   "bg-sky-500",
  },
  cancelled: {
    label: "Cancelled",
    cls:   "bg-slate-100 text-slate-500 border border-slate-200",
    dot:   "bg-slate-400",
  },
};

interface StatusBadgeProps {
  status: Status | string;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const cfg = STATUS_CONFIG[status as Status] ?? {
    label: status.replace(/_/g, " "),
    cls:   "bg-slate-100 text-slate-600 border border-slate-200",
    dot:   "bg-slate-400",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold capitalize",
        cfg.cls,
        className
      )}
    >
      <span
        className={cn(
          "w-1.5 h-1.5 rounded-full shrink-0",
          cfg.dot,
          cfg.pulse && "animate-pulse-soft"
        )}
      />
      {cfg.label}
    </span>
  );
}
