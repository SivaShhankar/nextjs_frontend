import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  [
    "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold",
    "ring-offset-background transition-all duration-200",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
    "disabled:pointer-events-none disabled:opacity-50",
    "active:scale-[0.98]",
  ].join(" "),
  {
    variants: {
      variant: {
        default: [
          "bg-indigo-600 text-white",
          "hover:bg-indigo-700",
          "shadow-[0_1px_2px_rgba(0,0,0,0.08),0_2px_8px_rgba(79,70,229,0.25)]",
          "hover:shadow-[0_2px_4px_rgba(0,0,0,0.1),0_4px_16px_rgba(79,70,229,0.35)]",
          "hover:-translate-y-0.5",
        ].join(" "),
        destructive: [
          "bg-rose-500 text-white",
          "hover:bg-rose-600",
          "shadow-[0_1px_2px_rgba(0,0,0,0.08),0_2px_8px_rgba(244,63,94,0.2)]",
          "hover:shadow-[0_2px_4px_rgba(0,0,0,0.1),0_4px_16px_rgba(244,63,94,0.3)]",
          "hover:-translate-y-0.5",
        ].join(" "),
        outline: [
          "border border-slate-200 bg-white text-slate-700",
          "hover:bg-slate-50 hover:border-indigo-300 hover:text-indigo-700",
        ].join(" "),
        secondary: [
          "bg-slate-100 text-slate-700",
          "hover:bg-slate-200",
        ].join(" "),
        ghost: [
          "text-slate-600",
          "hover:bg-slate-100 hover:text-slate-900",
        ].join(" "),
        link: "text-indigo-600 underline-offset-4 hover:underline",
        success: [
          "bg-emerald-600 text-white",
          "hover:bg-emerald-700",
          "shadow-[0_1px_2px_rgba(0,0,0,0.08),0_2px_8px_rgba(16,185,129,0.2)]",
          "hover:-translate-y-0.5",
        ].join(" "),
        warning: [
          "bg-amber-500 text-white",
          "hover:bg-amber-600",
          "shadow-[0_1px_2px_rgba(0,0,0,0.08),0_2px_8px_rgba(245,158,11,0.2)]",
          "hover:-translate-y-0.5",
        ].join(" "),
      },
      size: {
        default: "h-10 px-4 py-2",
        sm:      "h-8 rounded-lg px-3 text-xs",
        lg:      "h-11 rounded-xl px-6 text-[15px]",
        icon:    "h-10 w-10",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  loading?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, loading, children, disabled, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(buttonVariants({ variant, size, className }))}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin shrink-0" />
      )}
      {children}
    </button>
  )
);
Button.displayName = "Button";

export { Button, buttonVariants };
