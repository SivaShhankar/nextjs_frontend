"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import AdminLayout from "@/components/layout/AdminLayout";
import { loanApi } from "@/lib/api";
import { Analytics, LoanApplication } from "@/types";
import { formatCurrency, formatDate } from "@/lib/utils";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Card, CardContent, CardHeader, CardTitle, Spinner } from "@/components/ui/index";
import {
  FileText, Users, CheckCircle2, XCircle,
  Clock, TrendingUp, IndianRupee, ArrowRight, BarChart3,
} from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

const PIE_COLORS = ["#3b82f6", "#22c55e", "#ef4444", "#a855f7", "#f59e0b"];

export default function AdminDashboardPage() {
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [recentApps, setRecentApps] = useState<LoanApplication[]>([]);
  const [loading, setLoading] = useState(true);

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
      <div className="flex justify-center items-center h-64"><Spinner /></div>
    </AdminLayout>
  );

  const pieData = analytics ? [
    { name: "Submitted", value: analytics.pending_applications },
    { name: "Approved", value: analytics.approved_applications },
    { name: "Rejected", value: analytics.rejected_applications },
    { name: "Disbursed", value: analytics.disbursed_applications },
  ].filter(d => d.value > 0) : [];

  const barData = [
    { name: "Total", value: analytics?.total_applications || 0 },
    { name: "Pending", value: analytics?.pending_applications || 0 },
    { name: "Approved", value: analytics?.approved_applications || 0 },
    { name: "Rejected", value: analytics?.rejected_applications || 0 },
    { name: "Disbursed", value: analytics?.disbursed_applications || 0 },
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">Overview of all loan operations</p>
        </div>

        {/* KPI cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Total Applications", value: analytics?.total_applications, icon: FileText, color: "text-blue-600", bg: "bg-blue-50" },
            { label: "Total Customers", value: analytics?.total_customers, icon: Users, color: "text-indigo-600", bg: "bg-indigo-50" },
            { label: "Approved Loans", value: analytics?.approved_applications, icon: CheckCircle2, color: "text-green-600", bg: "bg-green-50" },
            { label: "This Month", value: analytics?.applications_this_month, icon: TrendingUp, color: "text-purple-600", bg: "bg-purple-50" },
          ].map((s) => (
            <Card key={s.label}>
              <CardContent className="p-5">
                <div className={`w-10 h-10 ${s.bg} rounded-xl flex items-center justify-center mb-3`}>
                  <s.icon className={`w-5 h-5 ${s.color}`} />
                </div>
                <p className="text-2xl font-bold text-gray-900">{s.value ?? "—"}</p>
                <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Amount cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card>
            <CardContent className="p-5 flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center">
                <IndianRupee className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Total Loan Amount Requested</p>
                <p className="text-2xl font-bold text-gray-900">{formatCurrency(analytics?.total_loan_amount || 0)}</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5 flex items-center gap-4">
              <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Total Approved Loan Amount</p>
                <p className="text-2xl font-bold text-gray-900">{formatCurrency(analytics?.approved_loan_amount || 0)}</p>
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
                <BarChart data={barData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Status Distribution</CardTitle></CardHeader>
            <CardContent>
              {pieData.length > 0 ? (
                <div className="flex items-center gap-4">
                  <ResponsiveContainer width="60%" height={200}>
                    <PieChart>
                      <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value">
                        {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="space-y-2">
                    {pieData.map((d, i) => (
                      <div key={d.name} className="flex items-center gap-2 text-sm">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }} />
                        <span className="text-gray-600">{d.name}</span>
                        <span className="font-bold ml-auto">{d.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-center text-gray-400 py-10">No data yet</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Recent applications */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Recent Applications</CardTitle>
              <Link href="/admin/applications">
                <span className="text-sm text-blue-600 hover:underline flex items-center gap-1">
                  View all <ArrowRight className="w-3 h-3" />
                </span>
              </Link>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50">
                    {["App Number", "Customer", "Type", "Amount", "Status", "Date"].map(h => (
                      <th key={h} className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {recentApps.map((app) => (
                    <tr key={app.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <Link href={`/admin/applications/${app.id}`} className="text-blue-600 hover:underline font-medium">
                          {app.application_number}
                        </Link>
                      </td>
                      <td className="px-6 py-4 text-gray-900">
                        {app.applicant?.first_name} {app.applicant?.last_name}
                      </td>
                      <td className="px-6 py-4 text-gray-600">{app.loan_type?.name}</td>
                      <td className="px-6 py-4 font-semibold">{formatCurrency(app.amount_requested)}</td>
                      <td className="px-6 py-4"><StatusBadge status={app.status} /></td>
                      <td className="px-6 py-4 text-gray-500">{formatDate(app.created_at)}</td>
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
