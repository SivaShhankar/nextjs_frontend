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

const STATUS_CONFIG: Record<
  Status,
  { label: string; className: string }
> = {
  draft: {
    label: "Draft",
    className: "bg-navy-600 text-navy-100",
  },
  submitted: {
    label: "Submitted",
    className: "bg-info-bg text-info-foreground",
  },
  under_review: {
    label: "Under Review",
    className: "bg-warning-bg text-warning-foreground",
  },
  approved: {
    label: "Approved",
    className: "bg-success-bg text-success-foreground",
  },
  rejected: {
    label: "Rejected",
    className: "bg-danger-bg text-danger-foreground",
  },
  disbursed: {
    label: "Disbursed",
    className: "bg-info-bg text-info-foreground",
  },
  cancelled: {
    label: "Cancelled",
    className: "bg-navy-600 text-navy-100",
  },
};

interface StatusBadgeProps {
  status: Status | string;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status as Status] ?? {
    label: status,
    className: "bg-navy-600 text-navy-100",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium",
        config.className,
        className
      )}
    >
      {config.label}
    </span>
  );
}
