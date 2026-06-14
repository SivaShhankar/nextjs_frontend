"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import AdminLayout from "@/components/layout/AdminLayout";
import { loanApi, userApi } from "@/lib/api";
import { LoanApplication, LoanStatus, User } from "@/types";
import { formatCurrency, formatDate, formatDateTime } from "@/lib/utils";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Card, CardContent, CardHeader, CardTitle, Spinner, Alert, Select, Textarea } from "@/components/ui/index";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, CheckCircle2, XCircle, UserCheck, FileText, BadgeCheck, Clock } from "lucide-react";

export default function AdminApplicationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [app, setApp] = useState<LoanApplication | null>(null);
  const [officers, setOfficers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({ type: "", text: "" });

  const { register, handleSubmit, setValue, watch } = useForm<{
    status: string;
    assigned_officer_id: string;
    remarks: string;
    rejection_reason: string;
    approved_amount: string;
    approved_interest_rate: string;
    approved_tenure_months: string;
    credit_score: string;
  }>();

  const watchStatus = watch("status");

  const load = () => {
    Promise.all([loanApi.getApplication(Number(id)), userApi.listOfficers()])
      .then(([a, o]) => {
        setApp(a.data);
        setOfficers(o.data);
        setValue("status", a.data.status);
        setValue("assigned_officer_id", a.data.assigned_officer_id ? String(a.data.assigned_officer_id) : "");
        setValue("remarks", a.data.remarks || "");
        setValue("rejection_reason", a.data.rejection_reason || "");
        setValue("approved_amount", a.data.approved_amount ? String(a.data.approved_amount) : "");
        setValue("approved_interest_rate", a.data.approved_interest_rate ? String(a.data.approved_interest_rate) : "");
        setValue("approved_tenure_months", a.data.approved_tenure_months ? String(a.data.approved_tenure_months) : "");
        setValue("credit_score", a.data.credit_score ? String(a.data.credit_score) : "");
      })
      .catch(() => router.replace("/admin/applications"))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [id]);

  const onSave = async (data: any) => {
    setSaving(true);
    setMsg({ type: "", text: "" });
    try {
      await loanApi.updateApplication(Number(id), {
        status: data.status || undefined,
        assigned_officer_id: data.assigned_officer_id ? Number(data.assigned_officer_id) : undefined,
        remarks: data.remarks || undefined,
        rejection_reason: data.rejection_reason || undefined,
        approved_amount: data.approved_amount ? Number(data.approved_amount) : undefined,
        approved_interest_rate: data.approved_interest_rate ? Number(data.approved_interest_rate) : undefined,
        approved_tenure_months: data.approved_tenure_months ? Number(data.approved_tenure_months) : undefined,
        credit_score: data.credit_score ? Number(data.credit_score) : undefined,
      });
      setMsg({ type: "success", text: "Application updated successfully!" });
      load();
    } catch (e: any) {
      setMsg({ type: "error", text: e.response?.data?.detail || "Update failed" });
    } finally {
      setSaving(false);
    }
  };

  const quickAction = async (action: "approved" | "rejected" | "disbursed") => {
    setValue("status", action);
    handleSubmit(onSave)();
  };

  if (loading) return <AdminLayout><div className="flex justify-center items-center h-64"><Spinner /></div></AdminLayout>;
  if (!app) return null;

  const statusOpts = [
    { value: "submitted", label: "Submitted" },
    { value: "under_review", label: "Under Review" },
    { value: "approved", label: "Approved" },
    { value: "rejected", label: "Rejected" },
    { value: "disbursed", label: "Disbursed" },
    { value: "closed", label: "Closed" },
  ];

  return (
    <AdminLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <Link href="/admin/applications">
            <Button variant="ghost" size="sm" className="mb-3"><ArrowLeft className="w-4 h-4" />Back</Button>
          </Link>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{app.loan_type?.name}</h1>
              <p className="text-gray-500 text-sm">{app.application_number}</p>
            </div>
            <StatusBadge status={app.status as LoanStatus} />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: info panels */}
          <div className="lg:col-span-2 space-y-6">
            {/* Applicant */}
            <Card>
              <CardHeader><CardTitle>Applicant Details</CardTitle></CardHeader>
              <CardContent>
                <div className="flex items-center gap-4 mb-4 p-3 bg-gray-50 rounded-xl">
                  <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold">
                    {app.applicant?.first_name?.[0]}{app.applicant?.last_name?.[0]}
                  </div>
                  <div>
                    <p className="font-bold text-gray-900">{app.applicant?.first_name} {app.applicant?.last_name}</p>
                    <p className="text-sm text-gray-500">{app.applicant?.email}</p>
                    <p className="text-sm text-gray-500">{app.applicant?.phone || "No phone"}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { label: "Amount Requested", value: formatCurrency(app.amount_requested) },
                    { label: "Tenure", value: `${app.tenure_months} months` },
                    { label: "Monthly Income", value: app.monthly_income ? formatCurrency(app.monthly_income) : "—" },
                    { label: "Existing EMIs", value: app.existing_emi ? formatCurrency(app.existing_emi) : "₹0" },
                    { label: "EMI Estimate", value: app.emi_amount ? formatCurrency(app.emi_amount) : "—" },
                    { label: "Credit Score", value: app.credit_score || "Not set" },
                    { label: "Submitted", value: formatDate(app.submitted_at) },
                    { label: "Last Updated", value: formatDateTime(app.updated_at) },
                  ].map(({ label, value }) => (
                    <div key={label}>
                      <p className="text-xs text-gray-500 mb-0.5">{label}</p>
                      <p className="font-semibold text-gray-900">{value}</p>
                    </div>
                  ))}
                  <div className="col-span-2">
                    <p className="text-xs text-gray-500 mb-0.5">Purpose</p>
                    <p className="font-semibold text-gray-900">{app.purpose || "—"}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Documents */}
            <Card>
              <CardHeader><CardTitle>Documents ({app.documents?.length || 0})</CardTitle></CardHeader>
              <CardContent>
                {!app.documents?.length ? (
                  <p className="text-gray-400 text-sm text-center py-4">No documents uploaded</p>
                ) : (
                  <div className="space-y-2">
                    {app.documents.map((doc) => (
                      <div key={doc.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border border-gray-100">
                        <FileText className="w-4 h-4 text-blue-500 shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{doc.document_name}</p>
                          <p className="text-xs text-gray-500">{doc.document_type} · {formatDate(doc.uploaded_at)}</p>
                        </div>
                        {doc.is_verified ? (
                          <span className="flex items-center gap-1 text-xs text-green-600 font-medium">
                            <BadgeCheck className="w-4 h-4" />Verified
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 text-xs text-yellow-600 font-medium">
                            <Clock className="w-4 h-4" />Pending
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Status history */}
            <Card>
              <CardHeader><CardTitle>Status History</CardTitle></CardHeader>
              <CardContent>
                {(app.status_history || []).length === 0 ? (
                  <p className="text-gray-400 text-sm">No history yet</p>
                ) : (
                  <div className="space-y-3">
                    {app.status_history?.map((h, i) => (
                      <div key={h.id} className="flex gap-3 items-start">
                        <div className={`w-2 h-2 rounded-full mt-2 shrink-0 ${i === 0 ? "bg-blue-600" : "bg-gray-300"}`} />
                        <div>
                          <div className="flex items-center gap-2">
                            <StatusBadge status={h.to_status as LoanStatus} />
                            <span className="text-xs text-gray-400">{formatDateTime(h.created_at)}</span>
                          </div>
                          {h.remarks && <p className="text-xs text-gray-500 mt-0.5">{h.remarks}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right: action panel */}
          <div className="space-y-4">
            {/* Quick actions */}
            <Card>
              <CardHeader><CardTitle>Quick Actions</CardTitle></CardHeader>
              <CardContent className="space-y-2">
                {msg.text && <Alert variant={msg.type === "success" ? "success" : "error"} className="mb-2">{msg.text}</Alert>}
                {app.status !== "approved" && app.status !== "disbursed" && (
                  <Button variant="success" className="w-full" onClick={() => quickAction("approved")} loading={saving}>
                    <CheckCircle2 className="w-4 h-4" />Approve
                  </Button>
                )}
                {app.status === "approved" && (
                  <Button className="w-full bg-purple-600 hover:bg-purple-700" onClick={() => quickAction("disbursed")} loading={saving}>
                    <CheckCircle2 className="w-4 h-4" />Mark Disbursed
                  </Button>
                )}
                {app.status !== "rejected" && (
                  <Button variant="destructive" className="w-full" onClick={() => quickAction("rejected")} loading={saving}>
                    <XCircle className="w-4 h-4" />Reject
                  </Button>
                )}
              </CardContent>
            </Card>

            {/* Update form */}
            <form onSubmit={handleSubmit(onSave)}>
              <Card>
                <CardHeader><CardTitle>Update Application</CardTitle></CardHeader>
                <CardContent className="space-y-3">
                  <Select
                    label="Status"
                    options={statusOpts}
                    {...register("status")}
                  />
                  <Select
                    label="Assign Officer"
                    options={[{ value: "", label: "Unassigned" }, ...officers.map(o => ({ value: String(o.id), label: `${o.first_name} ${o.last_name}` }))]}
                    {...register("assigned_officer_id")}
                  />
                  <Input label="Credit Score" type="number" placeholder="750" {...register("credit_score")} />
                  {(watchStatus === "approved") && (
                    <>
                      <Input label="Approved Amount (₹)" type="number" {...register("approved_amount")} />
                      <Input label="Interest Rate (%)" type="number" step="0.1" {...register("approved_interest_rate")} />
                      <Input label="Approved Tenure (months)" type="number" {...register("approved_tenure_months")} />
                    </>
                  )}
                  <Textarea label="Remarks" placeholder="Internal notes…" rows={3} {...register("remarks")} />
                  {watchStatus === "rejected" && (
                    <Textarea label="Rejection Reason" placeholder="Reason for rejection…" rows={2} {...register("rejection_reason")} />
                  )}
                  <Button type="submit" className="w-full" loading={saving}>
                    <UserCheck className="w-4 h-4" />Save Changes
                  </Button>
                </CardContent>
              </Card>
            </form>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
