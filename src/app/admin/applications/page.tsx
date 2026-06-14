"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import AdminLayout from "@/components/layout/AdminLayout";
import { loanApi } from "@/lib/api";
import { LoanApplication, LoanStatus } from "@/types";
import { formatCurrency, formatDate } from "@/lib/utils";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Card, CardContent, Spinner, EmptyState, Select } from "@/components/ui/index";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, ArrowRight, FileText } from "lucide-react";

const STATUS_OPTS = [
  { value: "", label: "All Statuses" },
  { value: "submitted", label: "Submitted" },
  { value: "under_review", label: "Under Review" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "disbursed", label: "Disbursed" },
  { value: "closed", label: "Closed" },
];

export default function AdminApplicationsPage() {
  const [apps, setApps] = useState<LoanApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const pages = Math.ceil(total / 15) || 1;

  useEffect(() => {
    setLoading(true);
    loanApi.allApplications({ status: status || undefined, search: search || undefined, page, size: 15 })
      .then(r => { setApps(r.data.items); setTotal(r.data.total); })
      .finally(() => setLoading(false));
  }, [status, search, page]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearch(searchInput);
    setPage(1);
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">All Applications</h1>
          <p className="text-gray-500 text-sm mt-1">{total} total application{total !== 1 ? "s" : ""}</p>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <form onSubmit={handleSearch} className="flex gap-2 flex-1">
            <div className="relative flex-1 max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                className="w-full h-10 pl-9 pr-3 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Search name, email, app number…"
                value={searchInput}
                onChange={e => setSearchInput(e.target.value)}
              />
            </div>
            <Button type="submit" size="sm">Search</Button>
            {search && <Button type="button" variant="ghost" size="sm" onClick={() => { setSearch(""); setSearchInput(""); }}>Clear</Button>}
          </form>
          <div className="w-48">
            <Select
              options={STATUS_OPTS}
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
              <EmptyState icon={<FileText />} title="No applications found" description="Try adjusting your filters" />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-100 bg-gray-50">
                      {["App Number", "Customer", "Loan Type", "Amount", "EMI/mo", "Status", "Officer", "Date", ""].map(h => (
                        <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {apps.map((app) => (
                      <tr key={app.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-4">
                          <span className="font-mono text-xs text-blue-600 font-medium">{app.application_number}</span>
                        </td>
                        <td className="px-4 py-4">
                          <p className="font-medium text-gray-900">{app.applicant?.first_name} {app.applicant?.last_name}</p>
                          <p className="text-xs text-gray-500">{app.applicant?.email}</p>
                        </td>
                        <td className="px-4 py-4 text-gray-600">{app.loan_type?.name}</td>
                        <td className="px-4 py-4 font-semibold text-gray-900">{formatCurrency(app.amount_requested)}</td>
                        <td className="px-4 py-4 text-gray-600">{app.emi_amount ? formatCurrency(app.emi_amount) : "—"}</td>
                        <td className="px-4 py-4"><StatusBadge status={app.status as LoanStatus} /></td>
                        <td className="px-4 py-4 text-gray-500 text-xs">
                          {app.assigned_officer ? `${app.assigned_officer.first_name} ${app.assigned_officer.last_name}` : <span className="text-gray-300">Unassigned</span>}
                        </td>
                        <td className="px-4 py-4 text-gray-400 text-xs whitespace-nowrap">{formatDate(app.created_at)}</td>
                        <td className="px-4 py-4">
                          <Link href={`/admin/applications/${app.id}`}>
                            <Button size="sm" variant="ghost">
                              Review <ArrowRight className="w-3 h-3" />
                            </Button>
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        {pages > 1 && (
          <div className="flex items-center justify-center gap-2">
            <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Previous</Button>
            <span className="text-sm text-gray-500">Page {page} of {pages}</span>
            <Button variant="outline" size="sm" disabled={page === pages} onClick={() => setPage(p => p + 1)}>Next</Button>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
