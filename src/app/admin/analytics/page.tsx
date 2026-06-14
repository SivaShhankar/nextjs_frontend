"use client";
import { useEffect, useState } from "react";
import AdminLayout from "@/components/layout/AdminLayout";
import { loanApi } from "@/lib/api";
import { Analytics } from "@/types";
import { formatCurrency } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle, Spinner } from "@/components/ui/index";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Legend, RadialBarChart, RadialBar,
} from "recharts";

const COLORS = ["#3b82f6", "#22c55e", "#ef4444", "#a855f7", "#f59e0b", "#06b6d4"];

export default function AnalyticsPage() {
  const [data, setData] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loanApi.getAnalytics().then(r => setData(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <AdminLayout><div className="flex justify-center items-center h-64"><Spinner /></div></AdminLayout>;
  if (!data) return null;

  const statusData = [
    { name: "Submitted", value: data.pending_applications, fill: "#3b82f6" },
    { name: "Approved", value: data.approved_applications, fill: "#22c55e" },
    { name: "Rejected", value: data.rejected_applications, fill: "#ef4444" },
    { name: "Disbursed", value: data.disbursed_applications, fill: "#a855f7" },
  ];

  const amountData = [
    { name: "Total Requested", amount: data.total_loan_amount },
    { name: "Approved Amount", amount: data.approved_loan_amount },
  ];

  const approvalRate = data.total_applications > 0
    ? Math.round(((data.approved_applications + data.disbursed_applications) / data.total_applications) * 100)
    : 0;
  const rejectionRate = data.total_applications > 0
    ? Math.round((data.rejected_applications / data.total_applications) * 100)
    : 0;

  const kpis = [
    { label: "Total Applications", value: data.total_applications, color: "bg-blue-600" },
    { label: "Customers", value: data.total_customers, color: "bg-indigo-600" },
    { label: "Approval Rate", value: `${approvalRate}%`, color: "bg-green-600" },
    { label: "Rejection Rate", value: `${rejectionRate}%`, color: "bg-red-500" },
    { label: "This Month", value: data.applications_this_month, color: "bg-purple-600" },
    { label: "Disbursed", value: data.disbursed_applications, color: "bg-teal-600" },
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Analytics & Reports</h1>
          <p className="text-gray-500 text-sm mt-1">Comprehensive overview of loan operations</p>
        </div>

        {/* KPI grid */}
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          {kpis.map((k) => (
            <Card key={k.label}>
              <CardContent className="p-5">
                <div className={`w-2 h-8 rounded-full ${k.color} mb-3`} />
                <p className="text-2xl font-bold text-gray-900">{k.value}</p>
                <p className="text-xs text-gray-500 mt-0.5">{k.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Loan amount comparison */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card>
            <CardContent className="p-5 flex flex-col gap-4">
              <p className="font-semibold text-gray-900">Loan Portfolio</p>
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-500">Total Requested</span>
                    <span className="font-bold">{formatCurrency(data.total_loan_amount)}</span>
                  </div>
                  <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-500 rounded-full" style={{ width: "100%" }} />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-500">Approved Amount</span>
                    <span className="font-bold text-green-600">{formatCurrency(data.approved_loan_amount)}</span>
                  </div>
                  <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-green-500 rounded-full"
                      style={{ width: data.total_loan_amount > 0 ? `${(data.approved_loan_amount / data.total_loan_amount) * 100}%` : "0%" }}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <p className="font-semibold text-gray-900 mb-4">Approval vs Rejection</p>
              <div className="flex items-center gap-6">
                <div className="text-center">
                  <div className="text-4xl font-black text-green-600">{approvalRate}%</div>
                  <div className="text-xs text-gray-500 mt-1">Approval Rate</div>
                </div>
                <div className="flex-1 h-3 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-green-400 to-green-600 rounded-full transition-all" style={{ width: `${approvalRate}%` }} />
                </div>
                <div className="text-center">
                  <div className="text-4xl font-black text-red-500">{rejectionRate}%</div>
                  <div className="text-xs text-gray-500 mt-1">Rejection Rate</div>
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
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={statusData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                    {statusData.map((d, i) => <Cell key={i} fill={d.fill} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Status Distribution</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={statusData.filter(d => d.value > 0)}
                    cx="50%" cy="50%"
                    outerRadius={90}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    labelLine={false}
                  >
                    {statusData.map((d, i) => <Cell key={i} fill={d.fill} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Amount Comparison</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={amountData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis type="number" tick={{ fontSize: 10 }} tickFormatter={v => `₹${(v / 100000).toFixed(0)}L`} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={120} />
                  <Tooltip formatter={(v: number) => formatCurrency(v)} />
                  <Bar dataKey="amount" fill="#3b82f6" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Quick Stats</CardTitle></CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: "Pending Review", value: data.pending_applications, emoji: "⏳" },
                  { label: "Approved", value: data.approved_applications, emoji: "✅" },
                  { label: "Rejected", value: data.rejected_applications, emoji: "❌" },
                  { label: "Disbursed", value: data.disbursed_applications, emoji: "💰" },
                ].map(({ label, value, emoji }) => (
                  <div key={label} className="bg-gray-50 rounded-xl p-4 text-center">
                    <div className="text-2xl mb-1">{emoji}</div>
                    <p className="text-2xl font-bold text-gray-900">{value}</p>
                    <p className="text-xs text-gray-500">{label}</p>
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
