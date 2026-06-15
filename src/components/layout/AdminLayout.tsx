"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import { cn, getInitials } from "@/lib/utils";
import {
  LayoutDashboard, FileText, Users, BarChart3,
  LogOut, Menu, X, Landmark, Bell, ChevronUp,
  ShieldCheck, ActivitySquare,
} from "lucide-react";

const NAV = [
  { href: "/admin/dashboard",    label: "Dashboard",       icon: LayoutDashboard },
  { href: "/admin/applications", label: "Applications",    icon: FileText },
  { href: "/admin/customers",    label: "Customers",       icon: Users },
  { href: "/admin/analytics",    label: "Analytics",       icon: BarChart3 },
  { href: "/admin/users",        label: "User Management", icon: ShieldCheck, adminOnly: true },
];

const ROLE_COLORS: Record<string, string> = {
  admin:        "bg-indigo-50 text-indigo-600",
  loan_officer: "bg-sky-50 text-sky-600",
  default:      "bg-emerald-50 text-emerald-600",
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router   = useRouter();
  const { user, logout, isAuthenticated } = useAuthStore();
  const [sidebarOpen,    setSidebarOpen]    = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) router.replace("/login");
    else if (user?.role === "customer") router.replace("/dashboard");
  }, [isAuthenticated, user, router]);

  const handleLogout = () => { logout(); router.replace("/login"); };

  if (!user) return null;

  const filteredNav  = NAV.filter(n => !n.adminOnly || user.role === "admin");
  const roleCls      = ROLE_COLORS[user.role] ?? ROLE_COLORS.default;
  const roleLabel    = user.role.replace(/_/g, " ");

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Mobile backdrop */}
      <div
        onClick={() => setSidebarOpen(false)}
        className={cn(
          "fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-30 lg:hidden",
          sidebarOpen ? "block" : "hidden"
        )}
      />

      {/* ── Sidebar ── */}
      <aside className={cn(
        "fixed lg:static inset-y-0 left-0 bg-white border-r border-slate-200 flex flex-col z-40",
        "shadow-[4px_0_24px_rgba(0,0,0,0.02)] transition-all duration-300 overflow-hidden lg:h-full",
        "w-72",
        sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
      )}>

        {/* Logo */}
        <div className="h-16 flex items-center justify-between px-6 shrink-0 border-b border-slate-100">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-8 w-8 rounded-lg stat-icon-indigo flex items-center justify-center shrink-0">
              <Landmark className="w-4 h-4 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-slate-900 text-[15px] tracking-tight">MyApp</h1>
              <p className="text-[10px] text-slate-400 leading-none">Admin Console</p>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-slate-400 hover:text-slate-600 h-7 w-7 flex items-center justify-center rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* System status */}
        <div className="mx-4 mt-3 mb-1 flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-100">
          <ActivitySquare className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          <span className="text-[11px] font-semibold text-emerald-700">All systems operational</span>
          <span className="ml-auto h-1.5 w-1.5 bg-emerald-400 rounded-full animate-pulse-soft" />
        </div>

        {/* Nav */}
        <nav className="flex-1 min-h-0 px-3 space-y-0.5 py-3 overflow-y-auto sidebar-scroll">
          <p className="px-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">
            Management
          </p>
          {filteredNav.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || pathname.startsWith(href + "/");
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setSidebarOpen(false)}
                className={cn("nav-item", active && "active")}
              >
                <Icon className={cn("w-4 h-4 shrink-0", active ? "text-indigo-600" : "text-slate-400")} />
                {label}
              </Link>
            );
          })}
        </nav>

        {/* Profile footer */}
        <div className="border-t border-slate-100 relative shrink-0 px-3 py-2">
          <div
            onClick={() => setProfileMenuOpen(!profileMenuOpen)}
            className="flex items-center gap-2.5 rounded-xl hover:bg-slate-50 cursor-pointer transition-colors px-2 py-1.5"
          >
            <img
              src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user.first_name + " " + user.last_name)}&background=EEF2FF&color=4F46E5`}
              className="h-8 w-8 rounded-full border border-slate-100 shadow-sm shrink-0"
              alt="Profile"
            />
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-bold text-slate-900 leading-tight">
                {user.first_name} {user.last_name}
              </p>
              <p className="text-[11px] text-slate-400 truncate leading-tight capitalize">{roleLabel}</p>
            </div>
            <ChevronUp className={cn(
              "text-slate-300 transition-transform duration-200",
              profileMenuOpen ? "rotate-0" : "rotate-180"
            )} style={{ width: "10px", height: "10px" }} />
          </div>

          {profileMenuOpen && (
            <div className="absolute bottom-full mb-1 left-3 right-3 bg-white rounded-xl shadow-xl border border-slate-100 p-1 z-50">
              <div className="px-3 py-2 border-b border-slate-50 mb-1">
                <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-full capitalize", roleCls)}>
                  {roleLabel}
                </span>
              </div>
              <div className="my-1 h-px bg-slate-100" />
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-rose-600 hover:bg-rose-50 rounded-lg text-sm font-medium transition-colors"
              >
                <LogOut className="w-3 h-3" />
                Logout
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* ── Main ── */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-16 glass flex items-center justify-between px-4 lg:px-8 sticky top-0 z-30">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>

          <div className="flex items-center gap-3">
            {/* Role badge */}
            <div className={cn(
              "hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold capitalize",
              roleCls
            )}>
              <ShieldCheck className="w-3 h-3" />
              {roleLabel}
            </div>

            <button className="relative p-2 text-slate-400 hover:text-slate-800 transition-colors hover:bg-slate-100 rounded-lg">
              <Bell className="w-5 h-5" />
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
