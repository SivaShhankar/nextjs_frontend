"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Landmark, Mail, Lock, Eye, EyeOff, Zap } from "lucide-react";
import { authApi } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert } from "@/components/ui/index";

const schema = z.object({
  email:    z.string().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});
type FormData = z.infer<typeof schema>;

const DEMO_CREDS = {
  customer: { email: "customer@loanportal.com", password: "Customer@1234", label: "Customer",    cls: "bg-indigo-50 text-indigo-600 border-indigo-200 hover:bg-indigo-100" },
  admin:    { email: "admin@loanportal.com",    password: "Admin@1234",    label: "Admin",        cls: "bg-emerald-50 text-emerald-600 border-emerald-200 hover:bg-emerald-100" },
  officer:  { email: "officer@loanportal.com",  password: "Officer@1234",  label: "Loan Officer", cls: "bg-violet-50 text-violet-600 border-violet-200 hover:bg-violet-100" },
} as const;

export default function LoginPage() {
  const router   = useRouter();
  const { setAuth } = useAuthStore();
  const [showPwd, setShowPwd] = useState(false);
  const [error,   setError]   = useState("");

  const { register, handleSubmit, setValue, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const fillDemo = (role: keyof typeof DEMO_CREDS) => {
    setValue("email",    DEMO_CREDS[role].email);
    setValue("password", DEMO_CREDS[role].password);
  };

  const onSubmit = async (data: FormData) => {
    setError("");
    try {
      const res = await authApi.login(data.email, data.password);
      const { access_token, refresh_token, user } = res.data;
      setAuth(user, access_token, refresh_token);
      router.replace(user.role === "customer" ? "/dashboard" : "/admin/dashboard");
    } catch (e: any) {
      setError(e.response?.data?.detail || "Login failed. Please check your credentials.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Left panel — decorative */}
      <div className="hidden lg:flex flex-col justify-between w-[420px] bg-indigo-600 p-12 shrink-0">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-white/20 flex items-center justify-center">
            <Landmark className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-white text-lg tracking-tight">MyApp</span>
        </div>

        <div className="space-y-6">
          <div>
            <h2 className="text-3xl font-bold text-white leading-tight">
              Manage your loans<br />with confidence
            </h2>
            <p className="text-indigo-200 mt-3 text-sm leading-relaxed">
              Apply, track, and manage all your loan applications in one secure place.
            </p>
          </div>

          <div className="space-y-3">
            {[
              "Instant loan application",
              "Real-time status tracking",
              "Secure document upload",
              "24 × 7 account access",
            ].map(f => (
              <div key={f} className="flex items-center gap-2.5 text-sm text-indigo-100">
                <span className="h-5 w-5 rounded-full bg-indigo-500 flex items-center justify-center shrink-0">
                  <span className="text-white text-[10px]">✓</span>
                </span>
                {f}
              </div>
            ))}
          </div>
        </div>

        <p className="text-indigo-300 text-xs">© 2025 MyApp · Banking Made Simple</p>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-[400px]">
          {/* Mobile brand */}
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <div className="h-9 w-9 rounded-xl stat-icon-indigo flex items-center justify-center">
              <Landmark className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-slate-900 text-lg">MyApp</span>
          </div>

          <div className="mb-8">
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Welcome back</h1>
            <p className="text-slate-500 text-sm mt-1">Sign in to your account to continue</p>
          </div>

          {error && <Alert variant="error" className="mb-5">{error}</Alert>}

          {/* Demo credentials */}
          <div className="mb-6 p-4 bg-white rounded-2xl border border-slate-100 shadow-soft">
            <div className="flex items-center gap-2 mb-3">
              <Zap className="w-3.5 h-3.5 text-indigo-500" />
              <p className="text-xs font-bold text-slate-600">Quick Demo Access</p>
            </div>
            <div className="flex gap-2 flex-wrap">
              {(Object.keys(DEMO_CREDS) as Array<keyof typeof DEMO_CREDS>).map((role) => (
                <button
                  key={role}
                  onClick={() => fillDemo(role)}
                  className={`text-xs px-3 py-1.5 rounded-lg font-semibold border transition-all duration-150 ${DEMO_CREDS[role].cls}`}
                >
                  {DEMO_CREDS[role].label}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              label="Email Address"
              type="email"
              placeholder="you@example.com"
              leftIcon={<Mail className="w-4 h-4" />}
              error={errors.email?.message}
              {...register("email")}
            />

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-slate-700">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type={showPwd ? "text" : "password"}
                  placeholder="••••••••"
                  className={[
                    "flex h-10 w-full rounded-xl border bg-white pl-10 pr-10 py-2",
                    "text-sm text-slate-900 placeholder:text-slate-400",
                    "focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500",
                    "transition-all duration-150",
                    errors.password ? "border-rose-400" : "border-slate-200",
                  ].join(" ")}
                  {...register("password")}
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(!showPwd)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                >
                  {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-rose-600 font-medium">⚠ {errors.password.message}</p>
              )}
            </div>

            <Button type="submit" className="w-full mt-2" size="lg" loading={isSubmitting}>
              Sign In
            </Button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-6">
            Don&apos;t have an account?{" "}
            <Link href="/register" className="text-indigo-600 font-semibold hover:text-indigo-700 hover:underline underline-offset-4">
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
