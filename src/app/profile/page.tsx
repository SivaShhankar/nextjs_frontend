"use client";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import CustomerLayout from "@/components/layout/CustomerLayout";
import { userApi, authApi } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import { Card, CardContent, CardHeader, CardTitle, Alert, Select } from "@/components/ui/index";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getInitials } from "@/lib/utils";
import { User, MapPin, Briefcase, Lock, Save } from "lucide-react";

const profileSchema = z.object({
  first_name: z.string().min(2),
  last_name: z.string().min(2),
  phone: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  pincode: z.string().optional(),
  pan_number: z.string().optional(),
  aadhar_number: z.string().optional(),
  date_of_birth: z.string().optional(),
  annual_income: z.coerce.number().optional(),
  employment_type: z.string().optional(),
  employer_name: z.string().optional(),
});

const pwdSchema = z.object({
  current_password: z.string().min(1),
  new_password: z.string().min(8),
  confirm_password: z.string(),
}).refine(d => d.new_password === d.confirm_password, { message: "Passwords do not match", path: ["confirm_password"] });

type ProfileForm = z.infer<typeof profileSchema>;
type PwdForm = z.infer<typeof pwdSchema>;

const EMPLOYMENT_TYPES = [
  { value: "Salaried", label: "Salaried" },
  { value: "Self-Employed", label: "Self-Employed" },
  { value: "Business Owner", label: "Business Owner" },
  { value: "Freelancer", label: "Freelancer" },
  { value: "Retired", label: "Retired" },
  { value: "Other", label: "Other" },
];

export default function ProfilePage() {
  const { user, updateUser } = useAuthStore();
  const [profileMsg, setProfileMsg] = useState({ type: "", text: "" });
  const [pwdMsg, setPwdMsg] = useState({ type: "", text: "" });

  const { register: regProfile, handleSubmit: handleProfile, formState: { errors: pErr, isSubmitting: pSub }, reset } =
    useForm<ProfileForm>({ resolver: zodResolver(profileSchema) });

  const { register: regPwd, handleSubmit: handlePwd, formState: { errors: wErr, isSubmitting: wSub }, reset: resetPwd } =
    useForm<PwdForm>({ resolver: zodResolver(pwdSchema) });

  useEffect(() => {
    if (user) reset({
      first_name: user.first_name,
      last_name: user.last_name,
      phone: user.phone || "",
      address: user.address || "",
      city: user.city || "",
      state: user.state || "",
      pincode: user.pincode || "",
      pan_number: user.pan_number || "",
      aadhar_number: user.aadhar_number || "",
      date_of_birth: user.date_of_birth || "",
      annual_income: user.annual_income || undefined,
      employment_type: user.employment_type || "",
      employer_name: user.employer_name || "",
    });
  }, [user, reset]);

  const onProfileSave = async (data: ProfileForm) => {
    setProfileMsg({ type: "", text: "" });
    try {
      const res = await userApi.updateProfile(data);
      updateUser(res.data);
      setProfileMsg({ type: "success", text: "Profile updated successfully!" });
    } catch {
      setProfileMsg({ type: "error", text: "Failed to update profile." });
    }
  };

  const onPwdChange = async (data: PwdForm) => {
    setPwdMsg({ type: "", text: "" });
    try {
      await authApi.changePassword(data.current_password, data.new_password);
      setPwdMsg({ type: "success", text: "Password changed successfully!" });
      resetPwd();
    } catch (e: any) {
      setPwdMsg({ type: "error", text: e.response?.data?.detail || "Failed to change password." });
    }
  };

  if (!user) return null;

  return (
    <CustomerLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
          <p className="text-gray-500 text-sm mt-1">Manage your personal information</p>
        </div>

        {/* Avatar card */}
        <Card>
          <CardContent className="p-6 flex items-center gap-5">
            <div className="w-16 h-16 rounded-2xl bg-blue-600 flex items-center justify-center text-white font-bold text-xl">
              {getInitials(user.first_name, user.last_name)}
            </div>
            <div>
              <p className="text-xl font-bold text-gray-900">{user.first_name} {user.last_name}</p>
              <p className="text-gray-500 text-sm">{user.email}</p>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 text-xs font-medium mt-1 capitalize">
                {user.role}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Personal Info */}
        <form onSubmit={handleProfile(onProfileSave)}>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><User className="w-4 h-4" />Personal Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {profileMsg.text && (
                <Alert variant={profileMsg.type === "success" ? "success" : "error"}>{profileMsg.text}</Alert>
              )}
              <div className="grid grid-cols-2 gap-4">
                <Input label="First Name" error={pErr.first_name?.message} {...regProfile("first_name")} />
                <Input label="Last Name" error={pErr.last_name?.message} {...regProfile("last_name")} />
              </div>
              <Input label="Phone" {...regProfile("phone")} />
              <Input label="Date of Birth" type="date" {...regProfile("date_of_birth")} />
              <Input label="PAN Number" placeholder="ABCDE1234F" {...regProfile("pan_number")} />
              <Input label="Aadhar Number" placeholder="XXXX XXXX XXXX" {...regProfile("aadhar_number")} />
            </CardContent>
          </Card>

          <Card className="mt-4">
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><MapPin className="w-4 h-4" />Address</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input label="Street Address" {...regProfile("address")} />
              <div className="grid grid-cols-3 gap-4">
                <Input label="City" {...regProfile("city")} />
                <Input label="State" {...regProfile("state")} />
                <Input label="Pincode" {...regProfile("pincode")} />
              </div>
            </CardContent>
          </Card>

          <Card className="mt-4">
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Briefcase className="w-4 h-4" />Employment & Income</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Select
                label="Employment Type"
                options={EMPLOYMENT_TYPES}
                placeholder="Select type"
                {...regProfile("employment_type")}
              />
              <Input label="Employer Name" {...regProfile("employer_name")} />
              <Input label="Annual Income (₹)" type="number" error={pErr.annual_income?.message} {...regProfile("annual_income")} />
            </CardContent>
          </Card>

          <Button type="submit" className="w-full mt-4" loading={pSub}>
            <Save className="w-4 h-4" /> Save Profile
          </Button>
        </form>

        {/* Change Password */}
        <form onSubmit={handlePwd(onPwdChange)}>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Lock className="w-4 h-4" />Change Password</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {pwdMsg.text && (
                <Alert variant={pwdMsg.type === "success" ? "success" : "error"}>{pwdMsg.text}</Alert>
              )}
              <Input label="Current Password" type="password" error={wErr.current_password?.message} {...regPwd("current_password")} />
              <Input label="New Password" type="password" error={wErr.new_password?.message} {...regPwd("new_password")} />
              <Input label="Confirm New Password" type="password" error={wErr.confirm_password?.message} {...regPwd("confirm_password")} />
              <Button type="submit" variant="outline" loading={wSub}>Update Password</Button>
            </CardContent>
          </Card>
        </form>
      </div>
    </CustomerLayout>
  );
}
