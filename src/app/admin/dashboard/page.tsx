"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import AdminLayout from "@/components/layout/AdminLayout";
import { loanApi } from "@/lib/api";
import { Analytics, LoanApplication } from "@/types";
import { formatCurrency, formatDate } from "@/lib/utils";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Card, CardContent, CardHeader, CardTitle, Spinner } from "@/components/ui/index";
import { FileText, Users, CheckCircle2, TrendingUp, IndianRupee, ArrowRight, Banknote } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from "recharts";

const PIE_COLORS  = ["#6366f1", "#10b981", "#f43f5e", "#0ea5e9", "#f59e0b"];
const BAR_COLORS  = ["#6366f1", "#f59e0b", "#10b981", "#f43f5e", "#0ea5e9"];

const STAT_CARDS = [
  { key: "total_applications",      label: "Total Applications",  icon: FileText,     iconCls: "stat-icon-indigo"  },
  { key: "total_customers",         label: "Total Customers",     icon: Users,        iconCls: "stat-icon-sky"     },
  { key: "approved_applications",   label: "Approved Loans",      icon: CheckCircle2, iconCls: "stat-icon-emerald" },
  { key: "applications_this_month", label: "This Month",          icon: TrendingUp,   iconCls: "stat-icon-violet"  },
] as const;

const TABLE_HEADERS = ["App Number", "Customer", "Type", "Amount", "Status", "Date"];

export default function AdminDashboardPage() {
  const [analytics,  setAnalytics]  = useState<Analytics | null>(null);
  const [recentApps, setRecentApps] = useState<LoanApplication[]>([]);
  const [loading,    setLoading]    = useState(true);

  useEffect(() => {
    Promise.all([
      loanApi.getAnalytics(),
      loanApi.allApplications({ size: 5, page: 1 }),
    ]).then(([a, r]) => {
      setAnalytics(a.data);
      setRecentApps(r.data.items);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <AdminLayout>
      <div className="flex justify-center items-center h-64"><Spinner className="w-8 h-8" /></div>
    </AdminLayout>
  );

  const pieData = analytics ? [
    { name: "Submitted", value: analytics.pending_applications },
    { name: "Approved",  value: analytics.approved_applications },
    { name: "Rejected",  value: analytics.rejected_applications },
    { name: "Disbursed", value: analytics.disbursed_applications },
  ].filter(d => d.value > 0) : [];

  const barData = [
    { name: "Total",    value: analytics?.total_applications     ?? 0 },
    { name: "Pending",  value: analytics?.pending_applications   ?? 0 },
    { name: "Approved", value: analytics?.approved_applications  ?? 0 },
    { name: "Rejected", value: analytics?.rejected_applications  ?? 0 },
    { name: "Disbursed",value: analytics?.disbursed_applications ?? 0 },
  ];

  return (
    <AdminLayout>
      <div className="space-y-6 max-w-7xl mx-auto">

        {/* ── Header ── */}
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Admin Dashboard</h1>
          <p className="text-slate-500 text-sm mt-1">Overview of all loan operations</p>
        </div>

        {/* ── KPI cards ── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {STAT_CARDS.map((s) => (
            <Card key={s.key}>
              <CardContent className="p-5">
                <div className={`w-11 h-11 rounded-xl ${s.iconCls} flex items-center justify-center mb-4`}>
                  <s.icon className="w-5 h-5 text-white" />
                </div>
                <p className="text-2xl font-bold text-slate-900">{analytics?.[s.key] ?? "—"}</p>
                <p className="text-xs text-slate-500 mt-0.5 font-medium">{s.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* ── Amount cards ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card>
            <CardContent className="p-5 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl stat-icon-indigo flex items-center justify-center shrink-0">
                <IndianRupee className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium">Total Loan Amount Requested</p>
                <p className="text-2xl font-bold text-slate-900 mt-0.5">
                  {formatCurrency(analytics?.total_loan_amount || 0)}
                </p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl stat-icon-emerald flex items-center justify-center shrink-0">
                <Banknote className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium">Total Approved Loan Amount</p>
                <p className="text-2xl font-bold text-slate-900 mt-0.5">
                  {formatCurrency(analytics?.approved_loan_amount || 0)}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* ── Charts ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader><CardTitle>Applications by Status</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={barData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#fff",
                      border: "1px solid #e2e8f0",
                      borderRadius: "12px",
                      fontSize: "12px",
                      boxShadow: "0 4px 16px rgba(0,0,0,0.08)",
                    }}
                  />
                  <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                    {barData.map((_, i) => (
                      <Cell key={i} fill={BAR_COLORS[i % BAR_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Status Distribution</CardTitle></CardHeader>
            <CardContent>
              {pieData.length > 0 ? (
                <div className="flex items-center gap-4">
                  <ResponsiveContainer width="55%" height={200}>
                    <PieChart>
                      <Pie
                        data={pieData} cx="50%" cy="50%"
                        innerRadius={48} outerRadius={80}
                        paddingAngle={3} dataKey="value"
                      >
                        {pieData.map((_, i) => (
                          <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#fff",
                          border: "1px solid #e2e8f0",
                          borderRadius: "12px",
                          fontSize: "12px",
                          boxShadow: "0 4px 16px rgba(0,0,0,0.08)",
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="space-y-2.5 flex-1">
                    {pieData.map((d, i) => (
                      <div key={d.name} className="flex items-center gap-2 text-sm">
                        <div
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }}
                        />
                        <span className="text-slate-500 text-xs">{d.name}</span>
                        <span className="font-bold text-slate-900 ml-auto">{d.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-center text-slate-400 py-10 text-sm">No data yet</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* ── Recent applications table ── */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Recent Applications</CardTitle>
              <Link href="/admin/applications">
                <span className="text-sm text-indigo-600 hover:text-indigo-700 hover:underline underline-offset-4 flex items-center gap-1 font-semibold">
                  View all <ArrowRight className="w-3 h-3" />
                </span>
              </Link>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/60 premium-table">
                    {TABLE_HEADERS.map(h => (
                      <th key={h} className="text-left px-6 py-3">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {recentApps.map((app) => (
                    <tr key={app.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4">
                        <Link
                          href={`/admin/applications/${app.id}`}
                          className="text-indigo-600 hover:text-indigo-700 hover:underline underline-offset-4 font-semibold"
                        >
                          {app.application_number}
                        </Link>
                      </td>
                      <td className="px-6 py-4 text-slate-900 font-medium">
                        {app.applicant?.first_name} {app.applicant?.last_name}
                      </td>
                      <td className="px-6 py-4 text-slate-500">{app.loan_type?.name}</td>
                      <td className="px-6 py-4 font-semibold text-slate-900">{formatCurrency(app.amount_requested)}</td>
                      <td className="px-6 py-4"><StatusBadge status={app.status} /></td>
                      <td className="px-6 py-4 text-slate-400">{formatDate(app.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

      </div>
    </AdminLayout>
  );
}
