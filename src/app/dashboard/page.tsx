"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import CustomerLayout from "@/components/layout/CustomerLayout";
import { useAuthStore } from "@/store/authStore";
import { loanApi } from "@/lib/api";
import { LoanApplication } from "@/types";
import { formatCurrency, formatDate } from "@/lib/utils";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Card, CardContent, CardHeader, CardTitle, Spinner, EmptyState } from "@/components/ui/index";
import { Button } from "@/components/ui/button";
import {
  PlusCircle, FileText, Clock, CheckCircle2, XCircle,
  ArrowRight, IndianRupee, Home, Briefcase, Truck, UserCircle,
} from "lucide-react";

const STAT_CARDS = [
  { key: "total",    label: "Total Applications", icon: FileText,     iconCls: "stat-icon-indigo",  },
  { key: "approved", label: "Approved",           icon: CheckCircle2, iconCls: "stat-icon-emerald", },
  { key: "pending",  label: "Pending Review",     icon: Clock,        iconCls: "stat-icon-amber",   },
  { key: "rejected", label: "Rejected",           icon: XCircle,      iconCls: "stat-icon-rose",    },
] as const;

const LOAN_TYPES = [
  { title: "Personal Loan",  sub: "Up to ₹10L @ 10.5%", icon: UserCircle, href: "/apply?type=PERSONAL", iconCls: "stat-icon-indigo"  },
  { title: "Home Loan",      sub: "Up to ₹1Cr @ 8.5%",  icon: Home,       href: "/apply?type=HOME",     iconCls: "stat-icon-emerald" },
  { title: "Vehicle Loan",   sub: "Up to ₹25L @ 9.25%", icon: Truck,      href: "/apply?type=VEHICLE",  iconCls: "stat-icon-amber"   },
  { title: "Business Loan",  sub: "Up to ₹50L @ 12%",   icon: Briefcase,  href: "/apply?type=BUSINESS", iconCls: "stat-icon-sky"     },
];

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [applications, setApplications] = useState<LoanApplication[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loanApi.myApplications({ size: 10 })
      .then(r => setApplications(r.data.items))
      .finally(() => setLoading(false));
  }, []);

  const stats = {
    total:    applications.length,
    approved: applications.filter(a => a.status === "approved" || a.status === "disbursed").length,
    pending:  applications.filter(a => ["submitted", "under_review"].includes(a.status)).length,
    rejected: applications.filter(a => a.status === "rejected").length,
  };

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening";

  return (
    <CustomerLayout>
      <div className="space-y-6 max-w-7xl mx-auto">

        {/* ── Page header ── */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              Good {greeting}, {user?.first_name}!
            </h1>
            <p className="text-slate-500 text-sm mt-1">Here&apos;s a summary of your loan activity</p>
          </div>
          <Link href="/apply">
            <Button size="lg" className="hidden sm:flex gap-2">
              <PlusCircle className="w-4 h-4" />
              Apply for Loan
            </Button>
          </Link>
        </div>

        {/* ── Stat cards ── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {STAT_CARDS.map((s) => (
            <Card key={s.key} className="relative overflow-hidden">
              <CardContent className="p-5">
                <div className={`w-11 h-11 rounded-xl ${s.iconCls} flex items-center justify-center mb-4`}>
                  <s.icon className="w-5 h-5 text-white" />
                </div>
                <p className="text-2xl font-bold text-slate-900">{stats[s.key]}</p>
                <p className="text-xs text-slate-500 mt-0.5 font-medium">{s.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* ── Loan type quick cards ── */}
        <div>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3 px-1">
            Apply for a Loan
          </p>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {LOAN_TYPES.map((p) => (
              <Link key={p.title} href={p.href}>
                <div className="bg-white border border-slate-100 rounded-2xl p-4 hover:border-indigo-200 hover:shadow-[0_4px_16px_rgba(79,70,229,0.08)] transition-all duration-200 cursor-pointer group shadow-soft">
                  <div className={`w-10 h-10 rounded-xl ${p.iconCls} flex items-center justify-center mb-3`}>
                    <p.icon className="w-5 h-5 text-white" />
                  </div>
                  <p className="font-bold text-slate-900 text-sm group-hover:text-indigo-700 transition-colors">
                    {p.title}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">{p.sub}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* ── Recent applications ── */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Recent Applications</CardTitle>
              <Link href="/applications">
                <Button variant="ghost" size="sm" className="gap-1.5 text-slate-500 hover:text-indigo-700">
                  View all <ArrowRight className="w-3 h-3" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {loading ? (
              <div className="flex justify-center py-12">
                <Spinner className="w-6 h-6" />
              </div>
            ) : applications.length === 0 ? (
              <EmptyState
                icon={<FileText />}
                title="No applications yet"
                description="Apply for a loan to get started on your financial journey"
                action={
                  <Link href="/apply">
                    <Button>
                      <PlusCircle className="w-4 h-4" />
                      Apply Now
                    </Button>
                  </Link>
                }
              />
            ) : (
              <div className="divide-y divide-slate-50">
                {applications.slice(0, 5).map((app) => (
                  <Link key={app.id} href={`/applications/${app.id}`}>
                    <div className="flex items-center gap-4 px-6 py-4 hover:bg-slate-50 transition-colors group">
                      <div className="w-10 h-10 rounded-xl stat-icon-indigo flex items-center justify-center shrink-0">
                        <IndianRupee className="w-4 h-4 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-slate-900 text-sm group-hover:text-indigo-700 transition-colors">
                          {app.loan_type?.name}
                        </p>
                        <p className="text-xs text-slate-500">
                          {app.application_number} · {formatDate(app.created_at)}
                        </p>
                      </div>
                      <div className="text-right shrink-0 space-y-1">
                        <p className="font-bold text-slate-900 text-sm">{formatCurrency(app.amount_requested)}</p>
                        <StatusBadge status={app.status} />
                      </div>
                      <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-400 transition-colors shrink-0" />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

      </div>
    </CustomerLayout>
  );
}
