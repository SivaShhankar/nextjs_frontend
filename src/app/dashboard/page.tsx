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
  PlusCircle, FileText, TrendingUp, Clock,
  CheckCircle2, XCircle, ArrowRight, IndianRupee,
} from "lucide-react";

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [applications, setApplications] = useState<LoanApplication[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loanApi.myApplications({ size: 10 }).then(r => setApplications(r.data.items)).finally(() => setLoading(false));
  }, []);

  const stats = {
    total: applications.length,
    approved: applications.filter(a => a.status === "approved" || a.status === "disbursed").length,
    pending: applications.filter(a => ["submitted", "under_review"].includes(a.status)).length,
    rejected: applications.filter(a => a.status === "rejected").length,
  };

  return (
    <CustomerLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Good {new Date().getHours() < 12 ? "morning" : new Date().getHours() < 17 ? "afternoon" : "evening"},{" "}
              {user?.first_name}! 👋
            </h1>
            <p className="text-gray-500 text-sm mt-1">Here&apos;s a summary of your loan activity</p>
          </div>
          <Link href="/apply">
            <Button size="lg" className="hidden sm:flex">
              <PlusCircle className="w-4 h-4" />
              Apply for Loan
            </Button>
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Total Applications", value: stats.total, icon: FileText, color: "text-blue-600", bg: "bg-blue-50" },
            { label: "Approved", value: stats.approved, icon: CheckCircle2, color: "text-green-600", bg: "bg-green-50" },
            { label: "Pending Review", value: stats.pending, icon: Clock, color: "text-yellow-600", bg: "bg-yellow-50" },
            { label: "Rejected", value: stats.rejected, icon: XCircle, color: "text-red-600", bg: "bg-red-50" },
          ].map((s) => (
            <Card key={s.label}>
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className={`w-10 h-10 rounded-xl ${s.bg} flex items-center justify-center`}>
                    <s.icon className={`w-5 h-5 ${s.color}`} />
                  </div>
                </div>
                <p className="text-2xl font-bold text-gray-900">{s.value}</p>
                <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Quick actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { title: "Personal Loan", sub: "Up to ₹10L @ 10.5%", icon: "👤", href: "/apply?type=PERSONAL" },
            { title: "Home Loan", sub: "Up to ₹1Cr @ 8.5%", icon: "🏠", href: "/apply?type=HOME" },
            { title: "Vehicle Loan", sub: "Up to ₹25L @ 9.25%", icon: "🚗", href: "/apply?type=VEHICLE" },
            { title: "Business Loan", sub: "Up to ₹50L @ 12%", icon: "💼", href: "/apply?type=BUSINESS" },
          ].map((p) => (
            <Link key={p.title} href={p.href}>
              <div className="bg-white border border-gray-100 rounded-xl p-4 hover:border-blue-200 hover:shadow-md transition-all cursor-pointer group">
                <div className="text-2xl mb-2">{p.icon}</div>
                <p className="font-semibold text-gray-900 text-sm group-hover:text-blue-700 transition-colors">{p.title}</p>
                <p className="text-xs text-gray-500 mt-0.5">{p.sub}</p>
              </div>
            </Link>
          ))}
        </div>

        {/* Recent applications */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Recent Applications</CardTitle>
              <Link href="/applications">
                <Button variant="ghost" size="sm">
                  View all <ArrowRight className="w-3 h-3" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {loading ? (
              <div className="flex justify-center py-12"><Spinner /></div>
            ) : applications.length === 0 ? (
              <EmptyState
                icon={<FileText />}
                title="No applications yet"
                description="Apply for a loan to get started"
                action={<Link href="/apply"><Button><PlusCircle className="w-4 h-4" />Apply Now</Button></Link>}
              />
            ) : (
              <div className="divide-y divide-gray-50">
                {applications.slice(0, 5).map((app) => (
                  <Link key={app.id} href={`/applications/${app.id}`}>
                    <div className="flex items-center gap-4 px-6 py-4 hover:bg-gray-50 transition-colors">
                      <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
                        <IndianRupee className="w-4 h-4 text-blue-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-900 text-sm">{app.loan_type?.name}</p>
                        <p className="text-xs text-gray-500">{app.application_number} · {formatDate(app.created_at)}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-bold text-gray-900 text-sm">{formatCurrency(app.amount_requested)}</p>
                        <StatusBadge status={app.status} />
                      </div>
                      <ArrowRight className="w-4 h-4 text-gray-300" />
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
