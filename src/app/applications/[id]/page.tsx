"use client";

import { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import CustomerLayout from "@/components/layout/CustomerLayout";
import { loanApi, documentApi } from "@/lib/api";
import { LoanApplication, LoanStatus } from "@/types";
import { formatCurrency, formatDate, formatDateTime, formatFileSize } from "@/lib/utils";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Card, CardContent, CardHeader, CardTitle, Spinner, Alert } from "@/components/ui/index";
import { Button } from "@/components/ui/button";
import {
  ArrowLeft, Upload, FileText, CheckCircle2, XCircle,
  Clock, IndianRupee, Calendar, Trash2, BadgeCheck,
} from "lucide-react";

export default function ApplicationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [app, setApp] = useState<LoanApplication | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [uploadSuccess, setUploadSuccess] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const load = () => {
    loanApi.myApplication(Number(id))
      .then(r => setApp(r.data))
      .catch(() => router.replace("/applications"))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [id]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadError("");
    setUploadSuccess("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("document_type", "supporting_document");
      fd.append("application_id", id);
      await documentApi.upload(fd);
      setUploadSuccess("Document uploaded successfully!");
      load();
    } catch (err: any) {
      setUploadError(err.response?.data?.detail || "Upload failed");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleDeleteDoc = async (docId: number) => {
    if (!confirm("Delete this document?")) return;
    await documentApi.delete(docId);
    load();
  };

  if (loading) return (
    <CustomerLayout>
      <div className="flex justify-center items-center h-64"><Spinner /></div>
    </CustomerLayout>
  );
  if (!app) return null;

  const statusSteps: LoanStatus[] = ["submitted", "under_review", "approved", "disbursed"];
  const currentStep = app.status === "rejected" ? -1 : statusSteps.indexOf(app.status as LoanStatus);

  return (
    <CustomerLayout>
      <div className="space-y-6 max-w-3xl mx-auto">
        {/* Back + header */}
        <div>
          <Link href="/applications">
            <Button variant="ghost" size="sm" className="mb-3">
              <ArrowLeft className="w-4 h-4" /> Back to Applications
            </Button>
          </Link>
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">{app.loan_type?.name}</h1>
              <p className="text-slate-500 text-sm mt-0.5">{app.application_number}</p>
            </div>
            <StatusBadge status={app.status as LoanStatus} />
          </div>
        </div>

        {/* Progress tracker */}
        {app.status !== "rejected" && app.status !== "closed" && (
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-0">
                {statusSteps.map((step, i) => {
                  const done = i <= currentStep;
                  const active = i === currentStep;
                  return (
                    <div key={step} className="flex items-center flex-1">
                      <div className="flex flex-col items-center gap-1.5">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all ${done ? "bg-indigo-600 border-indigo-600 text-white" : "bg-white border-slate-200 text-slate-400"} ${active ? "ring-2 ring-indigo-200" : ""}`}>
                          {done && i < currentStep ? <CheckCircle2 className="w-4 h-4" /> : i + 1}
                        </div>
                        <span className="text-xs text-slate-500 whitespace-nowrap capitalize">
                          {step.replace("_", " ")}
                        </span>
                      </div>
                      {i < statusSteps.length - 1 && (
                        <div className={`h-0.5 flex-1 mx-1 mb-5 transition-all ${i < currentStep ? "bg-indigo-600" : "bg-slate-200"}`} />
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Rejection alert */}
        {app.status === "rejected" && (
          <Alert variant="error" title="Application Rejected">
            {app.rejection_reason || "Your application did not meet the eligibility criteria."}
          </Alert>
        )}

        {/* Approval details */}
        {(app.status === "approved" || app.status === "disbursed") && (
          <Alert variant="success" title="🎉 Loan Approved!">
            <div className="grid grid-cols-3 gap-4 mt-2">
              <div>
                <p className="text-xs opacity-75">Approved Amount</p>
                <p className="font-bold">{formatCurrency(app.approved_amount || app.amount_requested)}</p>
              </div>
              <div>
                <p className="text-xs opacity-75">Monthly EMI</p>
                <p className="font-bold">{formatCurrency(app.emi_amount || 0)}</p>
              </div>
              <div>
                <p className="text-xs opacity-75">Interest Rate</p>
                <p className="font-bold">{app.approved_interest_rate || app.loan_type?.interest_rate}% p.a.</p>
              </div>
            </div>
          </Alert>
        )}

        {/* Loan info */}
        <Card>
          <CardHeader><CardTitle>Loan Details</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-x-8 gap-y-4">
              {[
                { label: "Loan Type", value: app.loan_type?.name },
                { label: "Amount Requested", value: formatCurrency(app.amount_requested) },
                { label: "Tenure", value: `${app.tenure_months} months` },
                { label: "Interest Rate", value: `${app.loan_type?.interest_rate}% p.a.` },
                { label: "Monthly EMI", value: app.emi_amount ? formatCurrency(app.emi_amount) : "—" },
                { label: "Monthly Income", value: app.monthly_income ? formatCurrency(app.monthly_income) : "—" },
                { label: "Existing EMIs", value: app.existing_emi ? formatCurrency(app.existing_emi) : "₹0" },
                { label: "Credit Score", value: app.credit_score || "Not assessed" },
                { label: "Submitted On", value: formatDate(app.submitted_at) },
                { label: "Last Updated", value: formatDateTime(app.updated_at) },
              ].map(({ label, value }) => (
                <div key={label}>
                  <p className="text-xs text-slate-500 mb-0.5">{label}</p>
                  <p className="font-semibold text-slate-900">{value}</p>
                </div>
              ))}
              <div className="col-span-2">
                <p className="text-xs text-slate-500 mb-0.5">Purpose</p>
                <p className="font-semibold text-slate-900">{app.purpose || "—"}</p>
              </div>
              {app.remarks && (
                <div className="col-span-2">
                  <p className="text-xs text-slate-500 mb-0.5">Officer Remarks</p>
                  <p className="font-semibold text-slate-900">{app.remarks}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Assigned officer */}
        {app.assigned_officer && (
          <Card>
            <CardContent className="p-5 flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-600">
                {app.assigned_officer.first_name[0]}{app.assigned_officer.last_name[0]}
              </div>
              <div>
                <p className="text-xs text-slate-500">Assigned Loan Officer</p>
                <p className="font-semibold text-slate-900">{app.assigned_officer.first_name} {app.assigned_officer.last_name}</p>
                <p className="text-xs text-slate-500">{app.assigned_officer.email}</p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Documents */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Documents</CardTitle>
              <>
                <input
                  ref={fileInputRef}
                  type="file"
                  className="hidden"
                  accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                  onChange={handleUpload}
                />
                <Button
                  size="sm"
                  variant="outline"
                  disabled={uploading}
                  onClick={() => fileInputRef.current?.click()}
                >
                  {uploading
                    ? <span className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
                    : <Upload className="w-4 h-4" />}
                  Upload
                </Button>
              </>
            </div>
          </CardHeader>
          <CardContent>
            {uploadError && <Alert variant="error" className="mb-3">{uploadError}</Alert>}
            {uploadSuccess && <Alert variant="success" className="mb-3">{uploadSuccess}</Alert>}
            {!app.documents?.length ? (
              <div className="text-center py-8 text-slate-400">
                <FileText className="w-8 h-8 mx-auto mb-2 opacity-40" />
                <p className="text-sm">No documents uploaded yet</p>
              </div>
            ) : (
              <div className="space-y-2">
                {app.documents.map((doc) => (
                  <div key={doc.id} className="flex items-center gap-3 p-3 rounded-lg bg-slate-50 border border-slate-100">
                    <FileText className="w-5 h-5 text-indigo-500 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-900 truncate">{doc.document_name}</p>
                      <p className="text-xs text-slate-500">{formatFileSize(doc.file_size)} · {formatDate(doc.uploaded_at)}</p>
                    </div>
                    {doc.is_verified ? (
                      <BadgeCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                    ) : (
                      <Clock className="w-4 h-4 text-amber-500 shrink-0" />
                    )}
                    <button onClick={() => handleDeleteDoc(doc.id)} className="p-1 hover:text-rose-500 transition-colors text-slate-400">
                      <Trash2 className="w-4 h-4" />
                    </button>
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
            <div className="space-y-3">
              {(app.status_history || []).map((h, i) => (
                <div key={h.id} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${i === 0 ? "bg-indigo-600" : "bg-slate-200"}`}>
                      {h.to_status === "approved" ? <CheckCircle2 className="w-3.5 h-3.5 text-white" /> :
                       h.to_status === "rejected" ? <XCircle className="w-3.5 h-3.5 text-white" /> :
                       <Clock className="w-3.5 h-3.5 text-white" />}
                    </div>
                    {i < (app.status_history?.length || 0) - 1 && <div className="w-0.5 flex-1 bg-slate-100 my-1" />}
                  </div>
                  <div className="pb-3 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-slate-900 capitalize">{h.to_status.replace("_", " ")}</p>
                      <StatusBadge status={h.to_status as LoanStatus} />
                    </div>
                    {h.remarks && <p className="text-xs text-slate-500 mt-0.5">{h.remarks}</p>}
                    <p className="text-xs text-slate-400 mt-0.5">{formatDateTime(h.created_at)}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </CustomerLayout>
  );
}
