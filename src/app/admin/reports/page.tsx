"use client";
import { useEffect, useState } from "react";
import AdminLayout from "@/components/layout/AdminLayout";
import { loanApi, userApi } from "@/lib/api";
import { Analytics, LoanApplication, User } from "@/types";
import { formatCurrency } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle, Spinner } from "@/components/ui/index";
import { Button } from "@/components/ui/button";
import {
  FileText, Users, IndianRupee, TrendingUp, Download,
  BarChart2, PieChart, FileSpreadsheet, Calendar, CheckCircle2,
} from "lucide-react";

// ── CSV helper ────────────────────────────────────────────────────────────────
function downloadCSV(filename: string, headers: string[], rows: (string | number | undefined | null)[][]) {
  const escape = (v: string | number | undefined | null) =>
    `"${String(v ?? "").replace(/"/g, '""')}"`;
  const csv = [headers.map(escape), ...rows.map(r => r.map(escape))].map(r => r.join(",")).join("\n");
  const blob = new Blob(["﻿" + csv, ""], { type: "text/csv;charset=utf-8;" });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement("a");
  a.href     = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function fmt(d?: string) { return d ? new Date(d).toLocaleDateString("en-IN") : ""; }

// ── Export functions ──────────────────────────────────────────────────────────
async function exportApplications() {
  const { data } = await loanApi.allApplications({ size: 1000, page: 1 });
  const apps: LoanApplication[] = data.items ?? data;
  downloadCSV(`applications_${Date.now()}.csv`,
    ["App Number", "Customer Name", "Email", "Phone", "Loan Type", "Amount (₹)", "Tenure (months)", "Status", "Monthly Income (₹)", "Credit Score", "Submitted Date"],
    apps.map(a => [
      a.application_number,
      `${a.applicant?.first_name ?? ""} ${a.applicant?.last_name ?? ""}`.trim(),
      a.applicant?.email,
      a.applicant?.phone,
      a.loan_type?.name,
      a.amount_requested,
      a.tenure_months,
      a.status,
      a.monthly_income,
      a.credit_score,
      fmt(a.submitted_at ?? a.created_at),
    ])
  );
}

async function exportFinancial() {
  const [appsRes, analyticsRes] = await Promise.all([
    loanApi.allApplications({ size: 1000, page: 1 }),
    loanApi.getAnalytics(),
  ]);
  const apps: LoanApplication[] = appsRes.data.items ?? appsRes.data;
  const an: Analytics = analyticsRes.data;
  const summaryRows: (string | number)[][] = [
    ["Total Applications",  an.total_applications],
    ["Pending",             an.pending_applications],
    ["Approved",            an.approved_applications],
    ["Rejected",            an.rejected_applications],
    ["Disbursed",           an.disbursed_applications],
    ["Total Requested (₹)", an.total_loan_amount],
    ["Total Approved (₹)",  an.approved_loan_amount],
    ["Total Customers",     an.total_customers],
    ["This Month",          an.applications_this_month],
    [],
    ["App Number", "Customer", "Loan Type", "Requested (₹)", "Approved (₹)", "Status", "Interest Rate (%)", "EMI (₹)", "Date"],
    ...apps.map(a => [
      a.application_number,
      `${a.applicant?.first_name ?? ""} ${a.applicant?.last_name ?? ""}`.trim(),
      a.loan_type?.name ?? "",
      a.amount_requested,
      a.approved_amount ?? "",
      a.status,
      a.approved_interest_rate ?? a.loan_type?.interest_rate ?? "",
      a.emi_amount ?? "",
      fmt(a.created_at),
    ]),
  ];
  downloadCSV(`financial_summary_${Date.now()}.csv`,
    ["Metric", "Value"],
    summaryRows
  );
}

async function exportCustomers() {
  const { data } = await userApi.list({ size: 1000, page: 1 });
  const users: User[] = (data.items ?? data).filter((u: User) => u.role === "customer");
  downloadCSV(`customers_${Date.now()}.csv`,
    ["ID", "First Name", "Last Name", "Email", "Phone", "City", "State", "Employment Type", "Annual Income (₹)", "Active", "Verified", "Joined Date"],
    users.map(u => [
      u.id, u.first_name, u.last_name, u.email, u.phone,
      u.city, u.state, u.employment_type, u.annual_income,
      u.is_active ? "Yes" : "No",
      u.is_verified ? "Yes" : "No",
      fmt(u.created_at),
    ])
  );
}

async function exportApprovalTrend(an: Analytics) {
  const total = an.total_applications || 1;
  downloadCSV(`approval_trend_${Date.now()}.csv`,
    ["Metric", "Count", "Rate (%)"],
    [
      ["Total Applications",   an.total_applications,  "100%"],
      ["Pending / Submitted",  an.pending_applications, `${Math.round((an.pending_applications  / total) * 100)}%`],
      ["Approved",             an.approved_applications, `${Math.round((an.approved_applications / total) * 100)}%`],
      ["Rejected",             an.rejected_applications, `${Math.round((an.rejected_applications / total) * 100)}%`],
      ["Disbursed",            an.disbursed_applications, `${Math.round((an.disbursed_applications / total) * 100)}%`],
      ["Approval+Disbursed",   an.approved_applications + an.disbursed_applications,
        `${Math.round(((an.approved_applications + an.disbursed_applications) / total) * 100)}%`],
    ]
  );
}

async function exportStatusBreakdown() {
  const { data } = await loanApi.allApplications({ size: 1000, page: 1 });
  const apps: LoanApplication[] = data.items ?? data;
  const byStatus: Record<string, LoanApplication[]> = {};
  apps.forEach(a => { (byStatus[a.status] = byStatus[a.status] ?? []).push(a); });
  const rows = Object.entries(byStatus).map(([status, list]) => [
    status,
    list.length,
    `${Math.round((list.length / apps.length) * 100)}%`,
    list.reduce((s, a) => s + a.amount_requested, 0),
  ]);
  downloadCSV(`status_breakdown_${Date.now()}.csv`,
    ["Status", "Count", "Share (%)", "Total Amount (₹)"],
    rows
  );
}

async function exportDisbursements() {
  const { data } = await loanApi.allApplications({ size: 1000, page: 1, status: "disbursed" });
  const apps: LoanApplication[] = (data.items ?? data).filter(
    (a: LoanApplication) => a.status === "disbursed"
  );
  downloadCSV(`disbursements_${Date.now()}.csv`,
    ["App Number", "Customer", "Email", "Loan Type", "Requested (₹)", "Approved (₹)", "Interest Rate (%)", "Tenure (months)", "EMI (₹)", "Approved Date"],
    apps.map(a => [
      a.application_number,
      `${a.applicant?.first_name ?? ""} ${a.applicant?.last_name ?? ""}`.trim(),
      a.applicant?.email,
      a.loan_type?.name,
      a.amount_requested,
      a.approved_amount ?? a.amount_requested,
      a.approved_interest_rate ?? a.loan_type?.interest_rate,
      a.approved_tenure_months ?? a.tenure_months,
      a.emi_amount ?? "",
      fmt(a.approved_at ?? a.updated_at),
    ])
  );
}

// ── Report config ─────────────────────────────────────────────────────────────
const REPORT_TYPES = [
  {
    title: "Applications Report",
    description: "Full list of all loan applications with status, type, and amounts",
    icon: FileText,
    iconCls: "stat-icon-indigo",
    format: "CSV",
    exportFn: (_: Analytics | null) => exportApplications(),
  },
  {
    title: "Financial Summary",
    description: "Total requested vs approved amounts, per-application breakdown",
    icon: IndianRupee,
    iconCls: "stat-icon-emerald",
    format: "CSV",
    exportFn: (_: Analytics | null) => exportFinancial(),
  },
  {
    title: "Customer Report",
    description: "Customer registrations with profile, income, and activity details",
    icon: Users,
    iconCls: "stat-icon-sky",
    format: "CSV",
    exportFn: (_: Analytics | null) => exportCustomers(),
  },
  {
    title: "Approval Rate Trend",
    description: "Approval, rejection, and disbursement rates with counts",
    icon: TrendingUp,
    iconCls: "stat-icon-violet",
    format: "CSV",
    exportFn: (an: Analytics | null) => exportApprovalTrend(an!),
  },
  {
    title: "Status Breakdown",
    description: "Application counts and share by status with total amounts",
    icon: BarChart2,
    iconCls: "stat-icon-amber",
    format: "CSV",
    exportFn: (_: Analytics | null) => exportStatusBreakdown(),
  },
  {
    title: "Disbursement Report",
    description: "Disbursed loans with approved amounts, interest rates, and EMI details",
    icon: FileSpreadsheet,
    iconCls: "stat-icon-rose",
    format: "CSV",
    exportFn: (_: Analytics | null) => exportDisbursements(),
  },
] as const;

const SUMMARY_KEYS = [
  { key: "total_applications",      label: "Total Applications", icon: FileText,     iconCls: "stat-icon-indigo"  },
  { key: "total_customers",         label: "Customers",          icon: Users,        iconCls: "stat-icon-sky"     },
  { key: "approved_applications",   label: "Approved",           icon: CheckCircle2, iconCls: "stat-icon-emerald" },
  { key: "applications_this_month", label: "This Month",         icon: Calendar,     iconCls: "stat-icon-violet"  },
] as const;

// ── Page ──────────────────────────────────────────────────────────────────────
export default function ReportsPage() {
  const [analytics,  setAnalytics]  = useState<Analytics | null>(null);
  const [loading,    setLoading]    = useState(true);
  const [generating, setGenerating] = useState<string | null>(null);
  const [exported,   setExported]   = useState<string | null>(null);
  const [exportErr,  setExportErr]  = useState<string | null>(null);

  useEffect(() => {
    loanApi.getAnalytics().then(r => setAnalytics(r.data)).finally(() => setLoading(false));
  }, []);

  const handleExport = async (title: string, exportFn: (an: Analytics | null) => Promise<void>) => {
    setGenerating(title);
    setExported(null);
    setExportErr(null);
    try {
      await exportFn(analytics);
      setExported(title);
      setTimeout(() => setExported(null), 3000);
    } catch (e: any) {
      setExportErr(`${title}: ${e?.response?.data?.detail ?? e?.message ?? "Export failed"}`);
      setTimeout(() => setExportErr(null), 4000);
    } finally {
      setGenerating(null);
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6 max-w-7xl mx-auto">

        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Reports</h1>
          <p className="text-slate-500 text-sm mt-1">Export operational data as CSV files</p>
        </div>

        {/* Toast feedback */}
        {exported && (
          <div className="flex items-center gap-2.5 px-4 py-3 bg-emerald-50 border border-emerald-100 rounded-xl text-sm font-medium text-emerald-700">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            {exported} downloaded successfully
          </div>
        )}
        {exportErr && (
          <div className="px-4 py-3 bg-rose-50 border border-rose-100 rounded-xl text-sm font-medium text-rose-700">
            {exportErr}
          </div>
        )}

        {/* Summary row */}
        {loading ? (
          <div className="flex justify-center items-center h-24"><Spinner className="w-6 h-6" /></div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {SUMMARY_KEYS.map((s) => (
              <Card key={s.key}>
                <CardContent className="p-5">
                  <div className={`w-11 h-11 rounded-xl ${s.iconCls} flex items-center justify-center mb-4`}>
                    <s.icon className="w-5 h-5 text-white" />
                  </div>
                  <p className="text-2xl font-bold text-slate-900">
                    {analytics ? (analytics as any)[s.key] : "—"}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5 font-medium">{s.label}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Amount highlight */}
        {analytics && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <CardContent className="p-5 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl stat-icon-indigo flex items-center justify-center shrink-0">
                  <IndianRupee className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-xs text-slate-500 font-medium">Total Amount Requested</p>
                  <p className="text-2xl font-bold text-slate-900 mt-0.5">
                    {formatCurrency(analytics.total_loan_amount)}
                  </p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-5 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl stat-icon-emerald flex items-center justify-center shrink-0">
                  <PieChart className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-xs text-slate-500 font-medium">Total Approved Amount</p>
                  <p className="text-2xl font-bold text-slate-900 mt-0.5">
                    {formatCurrency(analytics.approved_loan_amount)}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Report list */}
        <Card>
          <CardHeader><CardTitle>Available Reports</CardTitle></CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-slate-50">
              {REPORT_TYPES.map((r) => {
                const isGenerating = generating === r.title;
                const isDone       = exported   === r.title;
                return (
                  <div key={r.title} className="flex items-center gap-4 px-6 py-4 hover:bg-slate-50/60 transition-colors">
                    <div className={`w-10 h-10 rounded-xl ${r.iconCls} flex items-center justify-center shrink-0`}>
                      <r.icon className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-slate-900 text-sm">{r.title}</p>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded border bg-emerald-50 text-emerald-600 border-emerald-100">
                          {r.format}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">{r.description}</p>
                    </div>
                    <Button
                      size="sm"
                      variant={isDone ? "outline" : "outline"}
                      disabled={isGenerating || !!generating}
                      onClick={() => handleExport(r.title, r.exportFn)}
                      className={isDone ? "border-emerald-200 text-emerald-600 hover:bg-emerald-50" : ""}
                    >
                      {isGenerating ? (
                        <span className="w-3.5 h-3.5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                      ) : isDone ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : (
                        <Download className="w-3.5 h-3.5" />
                      )}
                      {isGenerating ? "Exporting…" : isDone ? "Downloaded" : "Export"}
                    </Button>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

      </div>
    </AdminLayout>
  );
}
