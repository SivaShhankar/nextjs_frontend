"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import { cn, getInitials } from "@/lib/utils";
import {
  LayoutDashboard, FileText, PlusCircle, User,
  LogOut, Menu, X, Landmark, Bell, ChevronUp,
  Settings, HelpCircle,
} from "lucide-react";

const NAV = [
  { href: "/dashboard",    label: "Dashboard",       icon: LayoutDashboard },
  { href: "/apply",        label: "Apply for Loan",  icon: PlusCircle },
  { href: "/applications", label: "My Applications", icon: FileText },
  { href: "/profile",      label: "Profile",         icon: User },
];

export default function CustomerLayout({ children }: { children: React.ReactNode }) {
  const pathname  = usePathname();
  const router    = useRouter();
  const { user, logout, isAuthenticated } = useAuthStore();
  const [sidebarOpen,    setSidebarOpen]    = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) router.replace("/login");
    else if (user?.role !== "customer") router.replace("/admin/dashboard");
  }, [isAuthenticated, user, router]);

  const handleLogout = () => { logout(); router.replace("/login"); };

  if (!user) return null;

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
            <h1 className="font-bold text-slate-900 text-[15px] tracking-tight truncate">
              MyApp <span className="text-slate-400 font-normal">Portal</span>
            </h1>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-slate-400 hover:text-slate-600 h-7 w-7 flex items-center justify-center rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 min-h-0 px-3 space-y-0.5 py-4 overflow-y-auto sidebar-scroll">
          <p className="px-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">
            Navigation
          </p>
          {NAV.map(({ href, label, icon: Icon }) => {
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

          <div className="pt-4 border-t border-slate-100 mt-4">
            <p className="px-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">
              Support
            </p>
            <Link href="/profile" className={cn("nav-item", pathname === "/profile" && "active")}>
              <Settings className={cn("w-4 h-4 shrink-0", pathname === "/profile" ? "text-indigo-600" : "text-slate-400")} />
              Settings
            </Link>
            <a href="#" className="nav-item">
              <HelpCircle className="w-4 h-4 shrink-0 text-slate-400" />
              Help Centre
            </a>
          </div>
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
              <p className="text-[11px] text-slate-400 truncate leading-tight">{user.email}</p>
            </div>
            <ChevronUp className={cn(
              "text-[10px] text-slate-300 transition-transform duration-200",
              profileMenuOpen ? "rotate-0" : "rotate-180"
            )} style={{ width: "10px", height: "10px" }} />
          </div>

          {profileMenuOpen && (
            <div className="absolute bottom-full mb-1 left-3 right-3 bg-white rounded-xl shadow-xl border border-slate-100 p-1 z-50">
              <div className="px-3 py-2 border-b border-slate-50 mb-1">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-600">
                  Customer
                </span>
              </div>
              <Link
                href="/profile"
                onClick={() => setProfileMenuOpen(false)}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-slate-600 hover:bg-slate-50 rounded-lg text-sm font-medium transition-colors"
              >
                <User className="w-3 h-3 text-slate-400" />
                Manage Profile
              </Link>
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
        {/* Header — glass effect matches bi_client_ui */}
        <header className="h-16 glass flex items-center justify-between px-4 lg:px-8 sticky top-0 z-30">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button className="relative p-2 text-slate-400 hover:text-slate-800 transition-colors hover:bg-slate-100 rounded-lg">
              <Bell className="w-5 h-5" />
              <span className="absolute -top-1 -right-1 h-4 w-4 bg-rose-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center border-2 border-white">
                1
              </span>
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
