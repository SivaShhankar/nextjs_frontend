"use client";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import AdminLayout from "@/components/layout/AdminLayout";
import { userApi } from "@/lib/api";
import { User } from "@/types";
import { formatDate, getInitials } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle, Alert, Spinner } from "@/components/ui/index";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuthStore } from "@/store/authStore";
import { UserPlus, Shield, CheckCircle2, XCircle } from "lucide-react";
import api from "@/lib/api";

const schema = z.object({
  first_name: z.string().min(2),
  last_name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional(),
  password: z.string().min(8),
});
type FormData = z.infer<typeof schema>;

export default function UserManagementPage() {
  const { user: me } = useAuthStore();
  const [officers, setOfficers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState({ type: "", text: "" });
  const { register, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm<FormData>({ resolver: zodResolver(schema) });

  const load = () => {
    setLoading(true);
    userApi.list({ role: "loan_officer" }).then(r => setOfficers(r.data)).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const onCreate = async (data: FormData) => {
    setMsg({ type: "", text: "" });
    try {
      await api.post("/users/loan-officers", data);
      setMsg({ type: "success", text: "Loan officer created successfully!" });
      reset();
      load();
    } catch (e: any) {
      setMsg({ type: "error", text: e.response?.data?.detail || "Failed to create officer" });
    }
  };

  const toggleStatus = async (u: User) => {
    await userApi.updateStatus(u.id, !u.is_active);
    load();
  };

  if (me?.role !== "admin") return (
    <AdminLayout>
      <Alert variant="error">Access restricted to Super Admins only.</Alert>
    </AdminLayout>
  );

  return (
    <AdminLayout>
      <div className="space-y-6 max-w-4xl">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
          <p className="text-gray-500 text-sm mt-1">Create and manage loan officers</p>
        </div>

        {/* Create officer */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><UserPlus className="w-4 h-4" />Create Loan Officer</CardTitle>
          </CardHeader>
          <CardContent>
            {msg.text && <Alert variant={msg.type === "success" ? "success" : "error"} className="mb-4">{msg.text}</Alert>}
            <form onSubmit={handleSubmit(onCreate)} className="grid grid-cols-2 gap-4">
              <Input label="First Name" error={errors.first_name?.message} {...register("first_name")} />
              <Input label="Last Name" error={errors.last_name?.message} {...register("last_name")} />
              <Input label="Email" type="email" error={errors.email?.message} {...register("email")} />
              <Input label="Phone" {...register("phone")} />
              <div className="col-span-2">
                <Input label="Password (min 8 chars)" type="password" error={errors.password?.message} {...register("password")} />
              </div>
              <div className="col-span-2">
                <Button type="submit" loading={isSubmitting}>
                  <UserPlus className="w-4 h-4" />Create Officer
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Officer list */}
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><Shield className="w-4 h-4" />Loan Officers ({officers.length})</CardTitle></CardHeader>
          <CardContent className="p-0">
            {loading ? (
              <div className="flex justify-center py-10"><Spinner /></div>
            ) : officers.length === 0 ? (
              <p className="text-center text-gray-400 py-8">No loan officers yet</p>
            ) : (
              <div className="divide-y divide-gray-50">
                {officers.map((o) => (
                  <div key={o.id} className="flex items-center gap-4 px-6 py-4">
                    <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-600 text-sm">
                      {getInitials(o.first_name, o.last_name)}
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900">{o.first_name} {o.last_name}</p>
                      <p className="text-xs text-gray-500">{o.email} · {o.phone || "No phone"}</p>
                    </div>
                    <div className="text-xs text-gray-400">Joined {formatDate(o.created_at)}</div>
                    {o.is_active ? (
                      <span className="flex items-center gap-1 text-xs text-green-700 bg-green-50 px-2 py-0.5 rounded-full">
                        <CheckCircle2 className="w-3 h-3" />Active
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-xs text-red-700 bg-red-50 px-2 py-0.5 rounded-full">
                        <XCircle className="w-3 h-3" />Inactive
                      </span>
                    )}
                    <Button size="sm" variant={o.is_active ? "destructive" : "success"} onClick={() => toggleStatus(o)}>
                      {o.is_active ? "Deactivate" : "Activate"}
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
