"use client";
import { useEffect, useState } from "react";
import AdminLayout from "@/components/layout/AdminLayout";
import { userApi } from "@/lib/api";
import { User } from "@/types";
import { formatDate, getInitials } from "@/lib/utils";
import { Card, CardContent, Spinner, EmptyState } from "@/components/ui/index";
import { Button } from "@/components/ui/button";
import { Search, Users, CheckCircle2, XCircle } from "lucide-react";

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const load = () => {
    setLoading(true);
    userApi.list({ role: "customer", search: search || undefined, page, size: 20 })
      .then(r => setCustomers(r.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [search, page]);

  const toggleStatus = async (user: User) => {
    await userApi.updateStatus(user.id, !user.is_active);
    load();
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Customers</h1>
          <p className="text-gray-500 text-sm mt-1">Manage registered customers</p>
        </div>

        <div className="flex gap-2">
          <form className="flex gap-2" onSubmit={e => { e.preventDefault(); setSearch(searchInput); setPage(1); }}>
            <div className="relative w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                className="w-full h-10 pl-9 pr-3 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Search by name or email…"
                value={searchInput}
                onChange={e => setSearchInput(e.target.value)}
              />
            </div>
            <Button size="sm" type="submit">Search</Button>
            {search && <Button size="sm" variant="ghost" onClick={() => { setSearch(""); setSearchInput(""); }}>Clear</Button>}
          </form>
        </div>

        <Card>
          <CardContent className="p-0">
            {loading ? (
              <div className="flex justify-center py-16"><Spinner /></div>
            ) : customers.length === 0 ? (
              <EmptyState icon={<Users />} title="No customers found" />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-100 bg-gray-50">
                      {["Customer", "Email", "Phone", "City", "Status", "Joined", "Action"].map(h => (
                        <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {customers.map((c) => (
                      <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-xs">
                              {getInitials(c.first_name, c.last_name)}
                            </div>
                            <span className="font-medium text-gray-900">{c.first_name} {c.last_name}</span>
                          </div>
                        </td>
                        <td className="px-4 py-4 text-gray-600">{c.email}</td>
                        <td className="px-4 py-4 text-gray-500">{c.phone || "—"}</td>
                        <td className="px-4 py-4 text-gray-500">{(c as any).city || "—"}</td>
                        <td className="px-4 py-4">
                          {c.is_active ? (
                            <span className="inline-flex items-center gap-1 text-xs text-green-700 bg-green-50 px-2 py-0.5 rounded-full font-medium">
                              <CheckCircle2 className="w-3 h-3" />Active
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs text-red-700 bg-red-50 px-2 py-0.5 rounded-full font-medium">
                              <XCircle className="w-3 h-3" />Inactive
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-4 text-gray-400 text-xs">{formatDate(c.created_at)}</td>
                        <td className="px-4 py-4">
                          <Button
                            size="sm"
                            variant={c.is_active ? "destructive" : "success"}
                            onClick={() => toggleStatus(c)}
                          >
                            {c.is_active ? "Deactivate" : "Activate"}
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="flex items-center justify-center gap-2">
          <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Previous</Button>
          <span className="text-sm text-gray-500">Page {page}</span>
          <Button variant="outline" size="sm" disabled={customers.length < 20} onClick={() => setPage(p => p + 1)}>Next</Button>
        </div>
      </div>
    </AdminLayout>
  );
}
