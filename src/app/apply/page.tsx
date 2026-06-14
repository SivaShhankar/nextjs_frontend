"use client";
import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import CustomerLayout from "@/components/layout/CustomerLayout";
import { loanApi } from "@/lib/api";
import { LoanType } from "@/types";
import { formatCurrency, calculateEMI } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle, Alert, Select, Textarea } from "@/components/ui/index";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CheckCircle2, Calculator, IndianRupee } from "lucide-react";

const schema = z.object({
  loan_type_id: z.string().min(1, "Select a loan type"),
  amount_requested: z.coerce.number().min(1000, "Enter a valid amount"),
  tenure_months: z.coerce.number().min(1, "Enter a valid tenure"),
  purpose: z.string().min(10, "Describe the purpose (min 10 characters)"),
  monthly_income: z.coerce.number().min(0, "Enter monthly income"),
  existing_emi: z.coerce.number().min(0).optional(),
});
type FormData = z.infer<typeof schema>;

function ApplyForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loanTypes, setLoanTypes] = useState<LoanType[]>([]);
  const [selectedType, setSelectedType] = useState<LoanType | null>(null);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [appNumber, setAppNumber] = useState("");
  const [emi, setEmi] = useState(0);

  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { existing_emi: 0 },
  });

  const watchAmount = watch("amount_requested");
  const watchTenure = watch("tenure_months");
  const watchTypeId = watch("loan_type_id");

  useEffect(() => {
    loanApi.getLoanTypes().then(r => {
      setLoanTypes(r.data);
      const typeCode = searchParams.get("type");
      if (typeCode) {
        const found = r.data.find((t: LoanType) => t.code === typeCode);
        if (found) { setValue("loan_type_id", String(found.id)); setSelectedType(found); }
      }
    });
  }, [searchParams, setValue]);

  useEffect(() => {
    const found = loanTypes.find(t => String(t.id) === watchTypeId);
    setSelectedType(found || null);
  }, [watchTypeId, loanTypes]);

  useEffect(() => {
    if (selectedType && watchAmount && watchTenure) {
      setEmi(calculateEMI(Number(watchAmount), selectedType.interest_rate, Number(watchTenure)));
    }
  }, [selectedType, watchAmount, watchTenure]);

  const onSubmit = async (data: FormData) => {
    setError("");
    try {
      const res = await loanApi.apply({ ...data, loan_type_id: Number(data.loan_type_id) });
      setAppNumber(res.data.application_number);
      setSuccess(true);
    } catch (e: any) {
      setError(e.response?.data?.detail || "Failed to submit application. Please try again.");
    }
  };

  if (success) {
    return (
      <CustomerLayout>
        <div className="max-w-lg mx-auto mt-10">
          <Card>
            <CardContent className="p-10 text-center">
              <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-8 h-8 text-green-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Application Submitted!</h2>
              <p className="text-gray-500 mb-4">Your application has been received and is under review.</p>
              <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 mb-6">
                <p className="text-xs text-blue-600 font-medium mb-1">Application Number</p>
                <p className="text-xl font-bold text-blue-800">{appNumber}</p>
              </div>
              <div className="flex gap-3">
                <Button variant="outline" className="flex-1" onClick={() => router.push("/applications")}>
                  View Applications
                </Button>
                <Button className="flex-1" onClick={() => { setSuccess(false); }}>
                  Apply Again
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </CustomerLayout>
    );
  }

  return (
    <CustomerLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Apply for a Loan</h1>
          <p className="text-gray-500 text-sm mt-1">Fill in the details below to submit your loan application</p>
        </div>

        {error && <Alert variant="error">{error}</Alert>}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Loan Type Selection */}
          <Card>
            <CardHeader><CardTitle>Loan Type</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                {loanTypes.map((lt) => (
                  <button
                    key={lt.id} type="button"
                    onClick={() => setValue("loan_type_id", String(lt.id))}
                    className={`p-4 rounded-xl border-2 text-left transition-all ${watchTypeId === String(lt.id) ? "border-blue-600 bg-blue-50" : "border-gray-100 hover:border-gray-200"}`}
                  >
                    <p className="font-semibold text-gray-900 text-sm">{lt.name}</p>
                    <p className="text-xs text-gray-500 mt-1">{lt.interest_rate}% p.a.</p>
                    <p className="text-xs text-gray-400">Up to {formatCurrency(lt.max_amount)}</p>
                  </button>
                ))}
              </div>
              {errors.loan_type_id && <p className="text-xs text-red-500">⚠ {errors.loan_type_id.message}</p>}
            </CardContent>
          </Card>

          {/* Loan Details */}
          <Card>
            <CardHeader><CardTitle>Loan Details</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <Input
                label={`Loan Amount (₹)${selectedType ? ` — Max ${formatCurrency(selectedType.max_amount)}` : ""}`}
                type="number"
                placeholder="500000"
                leftIcon={<IndianRupee className="w-4 h-4" />}
                error={errors.amount_requested?.message}
                {...register("amount_requested")}
              />
              {selectedType && (
                <Select
                  label="Tenure"
                  options={Array.from(
                    { length: Math.floor((selectedType.max_tenure_months - selectedType.min_tenure_months) / 12) + 1 },
                    (_, i) => {
                      const months = selectedType.min_tenure_months + i * 12;
                      return { value: months, label: `${months} months (${months / 12} year${months / 12 > 1 ? "s" : ""})` };
                    }
                  )}
                  placeholder="Select tenure"
                  error={errors.tenure_months?.message}
                  {...register("tenure_months")}
                />
              )}
              <Textarea
                label="Purpose of Loan"
                placeholder="Describe how you plan to use the loan…"
                rows={3}
                error={errors.purpose?.message}
                {...register("purpose")}
              />
            </CardContent>
          </Card>

          {/* Financial Details */}
          <Card>
            <CardHeader><CardTitle>Financial Information</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <Input
                label="Monthly Income (₹)"
                type="number"
                placeholder="50000"
                leftIcon={<IndianRupee className="w-4 h-4" />}
                error={errors.monthly_income?.message}
                {...register("monthly_income")}
              />
              <Input
                label="Existing EMIs (₹ per month)"
                type="number"
                placeholder="0"
                leftIcon={<IndianRupee className="w-4 h-4" />}
                error={errors.existing_emi?.message}
                {...register("existing_emi")}
              />
            </CardContent>
          </Card>

          {/* EMI Calculator */}
          {emi > 0 && (
            <Card>
              <CardContent className="p-5">
                <div className="flex items-center gap-3 mb-4">
                  <Calculator className="w-5 h-5 text-blue-600" />
                  <p className="font-semibold text-gray-900">EMI Estimate</p>
                </div>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Loan Amount</p>
                    <p className="font-bold text-gray-900">{formatCurrency(Number(watchAmount) || 0)}</p>
                  </div>
                  <div className="border-x border-gray-100">
                    <p className="text-xs text-gray-500 mb-1">Monthly EMI</p>
                    <p className="font-bold text-blue-700 text-lg">{formatCurrency(emi)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Interest Rate</p>
                    <p className="font-bold text-gray-900">{selectedType?.interest_rate}% p.a.</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
            Submit Application
          </Button>
        </form>
      </div>
    </CustomerLayout>
  );
}

export default function ApplyPage() {
  return <Suspense fallback={<div>Loading…</div>}><ApplyForm /></Suspense>;
}
