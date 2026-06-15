"use client";
import { useEffect, useState } from "react";
import AdminLayout from "@/components/layout/AdminLayout";
import { loanApi } from "@/lib/api";
import { Analytics } from "@/types";
import { formatCurrency } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle, Spinner } from "@/components/ui/index";
import {
  FileText, Users, CheckCircle2, XCircle, TrendingUp, Banknote,
  Clock, IndianRupee,
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from "recharts";

const CHART_COLORS = ["#6366f1", "#10b981", "#f43f5e", "#0ea5e9", "#f59e0b"];

const TOOLTIP_STYLE = {
  backgroundColor: "#fff",
  border: "1px solid #e2e8f0",
  borderRadius: "12px",
  fontSize: "12px",
  boxShadow: "0 4px 16px rgba(0,0,0,0.08)",
};

const KPI_CARDS = [
  { key: "total_applications",      label: "Total Applications",  icon: FileText,     iconCls: "stat-icon-indigo"  },
  { key: "total_customers",         label: "Total Customers",     icon: Users,        iconCls: "stat-icon-sky"     },
  { key: "approved_applications",   label: "Approved Loans",      icon: CheckCircle2, iconCls: "stat-icon-emerald" },
  { key: "rejected_applications",   label: "Rejected Loans",      icon: XCircle,      iconCls: "stat-icon-rose"    },
  { key: "applications_this_month", label: "This Month",          icon: TrendingUp,   iconCls: "stat-icon-violet"  },
  { key: "disbursed_applications",  label: "Disbursed",           icon: Banknote,     iconCls: "stat-icon-amber"   },
] as const;

const QUICK_STATS = [
  { key: "pending_applications",   label: "Pending Review", icon: Clock,        iconCls: "stat-icon-amber"   },
  { key: "approved_applications",  label: "Approved",       icon: CheckCircle2, iconCls: "stat-icon-emerald" },
  { key: "rejected_applications",  label: "Rejected",       icon: XCircle,      iconCls: "stat-icon-rose"    },
  { key: "disbursed_applications", label: "Disbursed",      icon: Banknote,     iconCls: "stat-icon-sky"     },
] as const;

export default function AnalyticsPage() {
  const [data, setData] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loanApi.getAnalytics().then(r => setData(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <AdminLayout>
      <div className="flex justify-center items-center h-64"><Spinner className="w-8 h-8" /></div>
    </AdminLayout>
  );
  if (!data) return null;

  const statusData = [
    { name: "Submitted", value: data.pending_applications },
    { name: "Approved",  value: data.approved_applications },
    { name: "Rejected",  value: data.rejected_applications },
    { name: "Disbursed", value: data.disbursed_applications },
  ];

  const pieData = statusData.filter(d => d.value > 0);

  const approvalRate = data.total_applications > 0
    ? Math.round(((data.approved_applications + data.disbursed_applications) / data.total_applications) * 100)
    : 0;
  const rejectionRate = data.total_applications > 0
    ? Math.round((data.rejected_applications / data.total_applications) * 100)
    : 0;

  return (
    <AdminLayout>
      <div className="space-y-6 max-w-7xl mx-auto">

        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Analytics</h1>
          <p className="text-slate-500 text-sm mt-1">Comprehensive overview of loan operations</p>
        </div>

        {/* KPI cards */}
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          {KPI_CARDS.map((k) => (
            <Card key={k.key}>
              <CardContent className="p-5">
                <div className={`w-11 h-11 rounded-xl ${k.iconCls} flex items-center justify-center mb-4`}>
                  <k.icon className="w-5 h-5 text-white" />
                </div>
                <p className="text-2xl font-bold text-slate-900">{(data as any)[k.key] ?? "—"}</p>
                <p className="text-xs text-slate-500 mt-0.5 font-medium">{k.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Portfolio + Approval/Rejection */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-xl stat-icon-indigo flex items-center justify-center shrink-0">
                  <IndianRupee className="w-5 h-5 text-white" />
                </div>
                <p className="font-bold text-slate-900">Loan Portfolio</p>
              </div>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="text-slate-500 font-medium">Total Requested</span>
                    <span className="font-bold text-slate-900">{formatCurrency(data.total_loan_amount)}</span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-indigo-500 rounded-full" style={{ width: "100%" }} />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="text-slate-500 font-medium">Approved Amount</span>
                    <span className="font-bold text-emerald-600">{formatCurrency(data.approved_loan_amount)}</span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 rounded-full transition-all"
                      style={{ width: data.total_loan_amount > 0 ? `${(data.approved_loan_amount / data.total_loan_amount) * 100}%` : "0%" }}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <p className="font-bold text-slate-900 mb-5">Approval vs Rejection</p>
              <div className="flex items-center gap-5">
                <div className="text-center shrink-0">
                  <div className="text-3xl font-black text-emerald-600">{approvalRate}%</div>
                  <div className="text-xs text-slate-500 mt-1 font-medium">Approval</div>
                </div>
                <div className="flex-1 space-y-2">
                  <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500 rounded-full transition-all" style={{ width: `${approvalRate}%` }} />
                  </div>
                  <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-rose-500 rounded-full transition-all" style={{ width: `${rejectionRate}%` }} />
                  </div>
                </div>
                <div className="text-center shrink-0">
                  <div className="text-3xl font-black text-rose-500">{rejectionRate}%</div>
                  <div className="text-xs text-slate-500 mt-1 font-medium">Rejection</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader><CardTitle>Applications by Status</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={statusData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                    {statusData.map((_, i) => (
                      <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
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
                          <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={TOOLTIP_STYLE} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="space-y-2.5 flex-1">
                    {pieData.map((d, i) => (
                      <div key={d.name} className="flex items-center gap-2 text-sm">
                        <div
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }}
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

          <Card>
            <CardHeader><CardTitle>Amount Comparison</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={180}>
                <BarChart
                  data={[
                    { name: "Total Requested", amount: data.total_loan_amount },
                    { name: "Approved Amount", amount: data.approved_loan_amount },
                  ]}
                  layout="vertical"
                  margin={{ top: 0, right: 0, left: 10, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis type="number" tick={{ fontSize: 10, fill: "#64748b" }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v / 100000).toFixed(0)}L`} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} width={110} />
                  <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v: number) => formatCurrency(v)} />
                  <Bar dataKey="amount" radius={[0, 6, 6, 0]}>
                    <Cell fill="#6366f1" />
                    <Cell fill="#10b981" />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Quick Stats</CardTitle></CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-3">
                {QUICK_STATS.map((s) => (
                  <div key={s.key} className="bg-slate-50 rounded-xl p-4">
                    <div className={`w-9 h-9 rounded-lg ${s.iconCls} flex items-center justify-center mb-3`}>
                      <s.icon className="w-4 h-4 text-white" />
                    </div>
                    <p className="text-xl font-bold text-slate-900">{(data as any)[s.key]}</p>
                    <p className="text-xs text-slate-500 mt-0.5 font-medium">{s.label}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

      </div>
    </AdminLayout>
  );
}
