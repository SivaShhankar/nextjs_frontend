"use client";
import * as React from "react";
import { cn } from "@/lib/utils";

// ─── Card ────────────────────────────────────────────────────────────────────
export function Card({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "bg-white rounded-2xl border border-slate-100 shadow-soft",
        "transition-all duration-200",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("flex flex-col gap-1 p-6 pb-4", className)} {...props}>{children}</div>;
}

export function CardTitle({ className, children, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3 className={cn("text-base font-bold text-slate-900 leading-tight tracking-tight", className)} {...props}>
      {children}
    </h3>
  );
}

export function CardDescription({ className, children, ...props }: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn("text-sm text-slate-500", className)} {...props}>{children}</p>;
}

export function CardContent({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("p-6 pt-0", className)} {...props}>{children}</div>;
}

export function CardFooter({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("flex items-center p-6 pt-0 gap-3", className)} {...props}>{children}</div>;
}

// ─── Badge ───────────────────────────────────────────────────────────────────
interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "success" | "warning" | "danger" | "info" | "purple" | "sky";
  dot?: boolean;
}

const BADGE_VARIANTS: Record<string, string> = {
  default: "bg-slate-100 text-slate-600 border border-slate-200",
  success: "bg-emerald-50 text-emerald-700 border border-emerald-100",
  warning: "bg-amber-50  text-amber-700  border border-amber-100",
  danger:  "bg-rose-50   text-rose-700   border border-rose-100",
  info:    "bg-indigo-50 text-indigo-700 border border-indigo-100",
  purple:  "bg-violet-50 text-violet-700 border border-violet-100",
  sky:     "bg-sky-50    text-sky-700    border border-sky-100",
};

const DOT_COLORS: Record<string, string> = {
  default: "bg-slate-400",
  success: "bg-emerald-500",
  warning: "bg-amber-500",
  danger:  "bg-rose-500",
  info:    "bg-indigo-500",
  purple:  "bg-violet-500",
  sky:     "bg-sky-500",
};

export function Badge({ className, variant = "default", dot = false, children, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold",
        BADGE_VARIANTS[variant],
        className
      )}
      {...props}
    >
      {dot && <span className={cn("w-1.5 h-1.5 rounded-full shrink-0", DOT_COLORS[variant])} />}
      {children}
    </span>
  );
}

// ─── Spinner ─────────────────────────────────────────────────────────────────
export function Spinner({ className }: { className?: string }) {
  return (
    <div className={cn(
      "w-5 h-5 rounded-full animate-spin shrink-0",
      "border-2 border-indigo-100 border-t-indigo-600",
      className
    )} />
  );
}

// ─── Select ──────────────────────────────────────────────────────────────────
interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: { label: string; value: string | number }[];
  placeholder?: string;
}

export function Select({ label, error, options, placeholder, className, ...props }: SelectProps) {
  return (
    <div className="flex flex-col gap-1.5 w-full">
      {label && <label className="text-sm font-semibold text-slate-700">{label}</label>}
      <select
        className={cn(
          "flex h-10 w-full rounded-xl border border-slate-200 bg-white px-3 py-2",
          "text-sm text-slate-900",
          "focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500",
          "disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-slate-50",
          "transition-all duration-150",
          error && "border-rose-400",
          className
        )}
        {...props}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
      {error && <p className="text-xs text-rose-600 font-medium">⚠ {error}</p>}
    </div>
  );
}

// ─── Textarea ────────────────────────────────────────────────────────────────
interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export function Textarea({ label, error, className, ...props }: TextareaProps) {
  return (
    <div className="flex flex-col gap-1.5 w-full">
      {label && <label className="text-sm font-semibold text-slate-700">{label}</label>}
      <textarea
        className={cn(
          "flex min-h-[88px] w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5",
          "text-sm text-slate-900 placeholder:text-slate-400",
          "focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500",
          "disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-150 resize-none",
          error && "border-rose-400",
          className
        )}
        {...props}
      />
      {error && <p className="text-xs text-rose-600 font-medium">⚠ {error}</p>}
    </div>
  );
}

// ─── Alert ───────────────────────────────────────────────────────────────────
interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "info" | "success" | "warning" | "error";
  title?: string;
}

const ALERT_STYLES: Record<string, string> = {
  info:    "bg-indigo-50 border border-indigo-200 text-indigo-800",
  success: "bg-emerald-50 border border-emerald-200 text-emerald-800",
  warning: "bg-amber-50  border border-amber-200  text-amber-800",
  error:   "bg-rose-50   border border-rose-200   text-rose-800",
};

export function Alert({ variant = "info", title, children, className, ...props }: AlertProps) {
  return (
    <div className={cn("rounded-xl p-4", ALERT_STYLES[variant], className)} {...props}>
      {title && <p className="font-bold mb-1">{title}</p>}
      <div className="text-sm">{children}</div>
    </div>
  );
}

// ─── Divider ─────────────────────────────────────────────────────────────────
export function Divider({ className }: { className?: string }) {
  return <hr className={cn("border-t border-slate-100 my-3", className)} />;
}

// ─── Empty State ─────────────────────────────────────────────────────────────
export function EmptyState({ icon, title, description, action }: {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
      {icon && (
        <div className="w-14 h-14 rounded-2xl stat-icon-indigo flex items-center justify-center mb-2 animate-float">
          <div className="text-white [&>svg]:w-6 [&>svg]:h-6">{icon}</div>
        </div>
      )}
      <p className="font-bold text-slate-900 text-lg">{title}</p>
      {description && <p className="text-slate-500 text-sm max-w-xs leading-relaxed">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
