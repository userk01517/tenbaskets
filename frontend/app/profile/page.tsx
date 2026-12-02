"use client";

import { useState } from "react";
import Footer from "@/components/Footer";
import Spinner from "@/components/ui/Spinner";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/api";
import toast from "react-hot-toast";
import axios from "axios";
import Link from "next/link";

interface ProfileForm {
  first_name: string;
  last_name: string;
  phone: string;
}

interface PasswordForm {
  old_password: string;
  new_password: string;
  new_password_confirm: string;
}

export default function ProfilePage() {
  const { isLoading: authLoading } = useRequireAuth();
  const { user, refreshUser } = useAuth();

  const [form, setForm] = useState<ProfileForm>({
    first_name: user?.first_name ?? "",
    last_name: user?.last_name ?? "",
    phone: user?.phone ?? "",
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const [pwForm, setPwForm] = useState<PasswordForm>({
    old_password: "",
    new_password: "",
    new_password_confirm: "",
  });
  const [pwErrors, setPwErrors] = useState<Partial<PasswordForm>>({});
  const [savingPassword, setSavingPassword] = useState(false);

  // Sync form once user loads (handles page refresh)
  const [synced, setSynced] = useState(false);
  if (user && !synced) {
    setForm({ first_name: user.first_name, last_name: user.last_name, phone: user.phone ?? "" });
    setSynced(true);
  }

  const setField = (f: keyof ProfileForm) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((prev) => ({ ...prev, [f]: e.target.value }));

  const setPwField = (f: keyof PasswordForm) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setPwForm((prev) => ({ ...prev, [f]: e.target.value }));

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await api.patch("/auth/me/", form);
      await refreshUser();
      toast.success("Profile updated successfully.");
    } catch (err) {
      if (axios.isAxiosError(err)) {
        toast.error(err.response?.data?.message || "Failed to update profile.");
      }
    } finally {
      setSavingProfile(false);
    }
  };

  const validatePassword = (): Partial<PasswordForm> => {
    const errs: Partial<PasswordForm> = {};
    if (!pwForm.old_password) errs.old_password = "Current password is required.";
    if (!pwForm.new_password) errs.new_password = "New password is required.";
    else if (pwForm.new_password.length < 8) errs.new_password = "Password must be at least 8 characters.";
    if (!pwForm.new_password_confirm) errs.new_password_confirm = "Please confirm your new password.";
    else if (pwForm.new_password !== pwForm.new_password_confirm) errs.new_password_confirm = "Passwords do not match.";
    return errs;
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validatePassword();
    if (Object.keys(errs).length) { setPwErrors(errs); return; }
    setPwErrors({});
    setSavingPassword(true);
    try {
      await api.post("/auth/change-password/", {
        old_password: pwForm.old_password,
        new_password: pwForm.new_password,
        new_password_confirm: pwForm.new_password_confirm,
      });
      toast.success("Password changed successfully.");
      setPwForm({ old_password: "", new_password: "", new_password_confirm: "" });
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const data = err.response?.data;
        if (data?.errors?.old_password) {
          setPwErrors({ old_password: data.errors.old_password[0] });
        } else {
          toast.error(data?.message || "Failed to change password.");
        }
      }
    } finally {
      setSavingPassword(false);
    }
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex flex-col">
        <div className="flex-1 flex justify-center items-center">
          <Spinner />
        </div>
      </div>
    );
  }

  const initials = `${user.first_name?.[0] ?? ""}${user.last_name?.[0] ?? ""}`.toUpperCase() || user.email[0].toUpperCase();

  return (
    <div className="min-h-screen flex flex-col bg-[#F5ECD7]">
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">

        {/* Header card */}
        <div className="bg-[#FDF6EC] rounded-2xl border border-[#EDD9BA] p-6 mb-6 flex items-center gap-5">
          <div className="w-16 h-16 rounded-full bg-[#2C1810] text-[#FDF6EC] flex items-center justify-center text-2xl font-bold shrink-0">
            {initials}
          </div>
          <div className="min-w-0">
            <h1 className="text-xl font-bold text-[#2C1810] truncate">
              {user.first_name} {user.last_name}
            </h1>
            <p className="text-[#8B6F5E] text-sm truncate">{user.email}</p>
            <span className="inline-block mt-1 text-xs px-2 py-0.5 rounded-full bg-[#EDD9BA] text-[#1A0F08] font-semibold uppercase tracking-wide">
              {user.role}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Personal info */}
          <div className="bg-[#FDF6EC] rounded-2xl border border-[#EDD9BA] p-6">
            <h2 className="font-bold text-[#2C1810] mb-5">Personal Information</h2>
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                {(["first_name", "last_name"] as const).map((field) => (
                  <div key={field}>
                    <label className="block text-sm font-medium text-[#1A0F08] mb-1 capitalize">
                      {field.replace("_", " ")}
                    </label>
                    <input
                      type="text"
                      value={form[field]}
                      onChange={setField(field)}
                      className="w-full px-3 py-2.5 text-sm rounded-lg border border-[#D4A574] bg-[#FDF6EC] focus:outline-none focus:ring-2 focus:ring-[#D4A574] focus:border-[#C4846A] transition-colors"
                    />
                  </div>
                ))}
              </div>
              <div>
                <label className="block text-sm font-medium text-[#1A0F08] mb-1">Email</label>
                <input
                  type="email"
                  value={user.email}
                  disabled
                  className="w-full px-3 py-2.5 text-sm rounded-lg border border-[#D4A574] bg-[#EDD9BA] text-[#8B6F5E] cursor-not-allowed"
                />
                <p className="text-xs text-[#8B6F5E] mt-1">Email cannot be changed.</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-[#1A0F08] mb-1">Phone</label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={setField("phone")}
                  placeholder="+977 98XXXXXXXX"
                  className="w-full px-3 py-2.5 text-sm rounded-lg border border-[#D4A574] bg-[#FDF6EC] focus:outline-none focus:ring-2 focus:ring-[#D4A574] focus:border-[#C4846A] transition-colors"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#1A0F08] mb-1">Username</label>
                <input
                  type="text"
                  value={user.username}
                  disabled
                  className="w-full px-3 py-2.5 text-sm rounded-lg border border-[#D4A574] bg-[#EDD9BA] text-[#8B6F5E] cursor-not-allowed"
                />
              </div>
              <button
                type="submit"
                disabled={savingProfile}
                className="w-full py-2.5 bg-[#2C1810] hover:bg-[#1A0F08] disabled:bg-[#D4A574] text-[#FDF6EC] font-semibold rounded-lg text-sm transition-colors"
              >
                {savingProfile ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                    </svg>
                    Saving…
                  </span>
                ) : (
                  "Save Changes"
                )}
              </button>
            </form>
          </div>

          <div className="space-y-6">
            {/* Change password */}
            <div className="bg-[#FDF6EC] rounded-2xl border border-[#EDD9BA] p-6">
              <h2 className="font-bold text-[#2C1810] mb-5">Change Password</h2>
              <form onSubmit={handleChangePassword} className="space-y-4">
                {(["old_password", "new_password", "new_password_confirm"] as const).map((field) => (
                  <div key={field}>
                    <label className="block text-sm font-medium text-[#1A0F08] mb-1">
                      {field === "old_password" ? "Current password" : field === "new_password" ? "New password" : "Confirm new password"}
                    </label>
                    <input
                      type="password"
                      value={pwForm[field]}
                      onChange={setPwField(field)}
                      autoComplete={field === "old_password" ? "current-password" : "new-password"}
                      className={`w-full px-3 py-2.5 text-sm rounded-lg border transition-colors outline-none focus:ring-2 focus:ring-[#D4A574] ${
                        pwErrors[field] ? "border-red-400 bg-red-50" : "border-[#D4A574] bg-[#FDF6EC] focus:border-[#C4846A]"
                      }`}
                    />
                    {pwErrors[field] && (
                      <p className="mt-1 text-xs text-red-600">{pwErrors[field]}</p>
                    )}
                  </div>
                ))}
                <button
                  type="submit"
                  disabled={savingPassword}
                  className="w-full py-2.5 bg-[#2C1810] hover:bg-[#1A0F08] disabled:bg-[#D4A574] text-[#FDF6EC] font-semibold rounded-lg text-sm transition-colors"
                >
                  {savingPassword ? "Changing…" : "Change Password"}
                </button>
              </form>
            </div>

            {/* Quick links */}
            <div className="bg-[#FDF6EC] rounded-2xl border border-[#EDD9BA] p-6">
              <h2 className="font-bold text-[#2C1810] mb-4">Quick Links</h2>
              <div className="space-y-2">
                {[
                  { href: "/orders", icon: "📦", label: "My Orders" },
                  { href: "/my-bookings", icon: "🎓", label: "My Bookings" },
                  { href: "/wishlist", icon: "💛", label: "Wishlist" },
                ].map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="flex items-center gap-3 p-3 rounded-xl hover:bg-[#FDF6EC] transition-colors group"
                  >
                    <span className="text-xl">{link.icon}</span>
                    <span className="text-sm font-medium text-[#1A0F08] group-hover:text-[#1A0F08] transition-colors">
                      {link.label}
                    </span>
                    <span className="ml-auto text-[#8B6F5E] group-hover:text-[#2C1810] text-sm">→</span>
                  </Link>
                ))}
                {user.role === "INSTRUCTOR" && (
                  <Link
                    href="/instructor/dashboard"
                    className="flex items-center gap-3 p-3 rounded-xl hover:bg-[#F5ECD7] transition-colors group"
                  >
                    <span className="text-xl">🎓</span>
                    <span className="text-sm font-medium text-[#1A0F08]">Instructor Dashboard</span>
                    <span className="ml-auto text-[#C4846A] text-sm">→</span>
                  </Link>
                )}
                {user.role === "ADMIN" && (
                  <Link
                    href="/admin"
                    className="flex items-center gap-3 p-3 rounded-xl hover:bg-[#F5ECD7] transition-colors group"
                  >
                    <span className="text-xl">⚙️</span>
                    <span className="text-sm font-medium text-[#1A0F08]">Admin Dashboard</span>
                    <span className="ml-auto text-[#C4846A] text-sm">→</span>
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Account details */}
        <div className="bg-[#FDF6EC] rounded-2xl border border-[#EDD9BA] p-6 mt-6">
          <h2 className="font-bold text-[#2C1810] mb-4">Account Details</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: "Member Since", value: new Date(user.date_joined).toLocaleDateString("en-NP", { year: "numeric", month: "long", day: "numeric" }) },
              { label: "Last Login", value: user.last_login ? new Date(user.last_login).toLocaleDateString("en-NP", { year: "numeric", month: "short", day: "numeric" }) : "—" },
              { label: "Account Type", value: user.role.charAt(0) + user.role.slice(1).toLowerCase() },
              { label: "Username", value: `@${user.username}` },
            ].map((item) => (
              <div key={item.label}>
                <p className="text-xs text-[#8B6F5E] mb-0.5">{item.label}</p>
                <p className="text-sm font-semibold text-[#1A0F08]">{item.value}</p>
              </div>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
