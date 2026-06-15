import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  leftIcon?: React.ReactNode;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, label, error, leftIcon, ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label && (
          <label className="text-sm font-semibold text-slate-700">{label}</label>
        )}
        <div className="relative">
          {leftIcon && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
              {leftIcon}
            </div>
          )}
          <input
            type={type}
            ref={ref}
            className={cn(
              "flex h-10 w-full rounded-xl border border-slate-200 bg-white px-3 py-2",
              "text-sm text-slate-900 placeholder:text-slate-400",
              "focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500",
              "disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-slate-50",
              "transition-all duration-150",
              leftIcon && "pl-10",
              error && "border-rose-400 focus:ring-rose-400/20 focus:border-rose-500",
              className
            )}
            {...props}
          />
        </div>
        {error && (
          <p className="text-xs text-rose-600 font-medium flex items-center gap-1">
            ⚠ {error}
          </p>
        )}
      </div>
    );
  }
);
Input.displayName = "Input";

export { Input };
