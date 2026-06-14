"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import CustomerLayout from "@/components/layout/CustomerLayout";
import { loanApi } from "@/lib/api";
import { LoanApplication, LoanStatus } from "@/types";
import { formatCurrency, formatDate } from "@/lib/utils";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Card, CardContent, Spinner, EmptyState, Select } from "@/components/ui/index";
import { Button } from "@/components/ui/button";
import { PlusCircle, ArrowRight, IndianRupee, Calendar, Clock } from "lucide-react";

const STATUS_OPTIONS = [
  { value: "", label: "All Statuses" },
  { value: "submitted", label: "Submitted" },
  { value: "under_review", label: "Under Review" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "disbursed", label: "Disbursed" },
];

export default function ApplicationsPage() {
  const [apps, setApps] = useState<LoanApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("");
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const pages = Math.ceil(total / 10) || 1;

  useEffect(() => {
    setLoading(true);
    loanApi.myApplications({ status: status || undefined, page, size: 10 })
      .then(r => { setApps(r.data.items); setTotal(r.data.total); })
      .finally(() => setLoading(false));
  }, [status, page]);

  return (
    <CustomerLayout>
      <div className="space-y-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">My Applications</h1>
            <p className="text-gray-500 text-sm mt-1">{total} application{total !== 1 ? "s" : ""} total</p>
          </div>
          <Link href="/apply">
            <Button><PlusCircle className="w-4 h-4" />New Application</Button>
          </Link>
        </div>

        {/* Filter */}
        <div className="flex gap-3">
          <div className="w-48">
            <Select
              options={STATUS_OPTIONS}
              value={status}
              onChange={e => { setStatus(e.target.value); setPage(1); }}
              placeholder="All Statuses"
            />
          </div>
        </div>

        <Card>
          <CardContent className="p-0">
            {loading ? (
              <div className="flex justify-center py-16"><Spinner /></div>
            ) : apps.length === 0 ? (
              <EmptyState
                icon={<IndianRupee />}
                title="No applications found"
                description={status ? "Try changing the filter" : "Submit your first loan application"}
                action={!status && <Link href="/apply"><Button><PlusCircle className="w-4 h-4" />Apply Now</Button></Link>}
              />
            ) : (
              <div className="divide-y divide-gray-50">
                {apps.map((app) => (
                  <Link key={app.id} href={`/applications/${app.id}`}>
                    <div className="flex items-center gap-4 px-6 py-5 hover:bg-gray-50 transition-colors group">
                      <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
                        <IndianRupee className="w-5 h-5 text-blue-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-semibold text-gray-900">{app.loan_type?.name}</p>
                          <StatusBadge status={app.status as LoanStatus} />
                        </div>
                        <p className="text-sm text-gray-500">{app.application_number}</p>
                        <div className="flex items-center gap-4 mt-1">
                          <span className="flex items-center gap-1 text-xs text-gray-400">
                            <Calendar className="w-3 h-3" />
                            {formatDate(app.created_at)}
                          </span>
                          <span className="flex items-center gap-1 text-xs text-gray-400">
                            <Clock className="w-3 h-3" />
                            {app.tenure_months} months
                          </span>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-bold text-gray-900">{formatCurrency(app.amount_requested)}</p>
                        {app.emi_amount && (
                          <p className="text-xs text-gray-500 mt-0.5">EMI: {formatCurrency(app.emi_amount)}/mo</p>
                        )}
                      </div>
                      <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-blue-500 transition-colors" />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Pagination */}
        {pages > 1 && (
          <div className="flex items-center justify-center gap-2">
            <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Previous</Button>
            <span className="text-sm text-gray-500">Page {page} of {pages}</span>
            <Button variant="outline" size="sm" disabled={page === pages} onClick={() => setPage(p => p + 1)}>Next</Button>
          </div>
        )}
      </div>
    </CustomerLayout>
  );
}
