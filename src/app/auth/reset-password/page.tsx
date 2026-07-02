"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useApp } from "@/lib/context";
import { api } from "@/lib/api";
import { Lock, Mail, ArrowRight, ArrowLeft, KeyRound, CheckCircle } from "lucide-react";
import Header from "@/components/Header";

const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,15}$/;

function ResetPasswordContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { showToast } = useApp();

  const [step, setStep] = useState<1 | 2>(1); // 1: Request, 2: Change
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("CUSTOMER");
  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const urlToken = searchParams.get("token") || "";
    if (urlToken) {
      setToken(urlToken);
      setStep(2);
    }
  }, [searchParams]);

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    try {
      // POST /reset-password/newPassword?email=...&role=...
      await api.post(`/reset-password/newPassword?email=${encodeURIComponent(email)}&role=${role}`);
      showToast("Password reset token sent to your email.", "success");
      setStep(2);
    } catch (err: any) {
      console.error("Forgot password failed:", err);
      const msg = err.message || err.error || "Failed to send reset link. Ensure email and role are correct.";
      showToast(msg, "error");
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !newPassword || !confirmPassword) return;

    if (!PASSWORD_REGEX.test(newPassword)) {
      showToast("Password must match validation requirements.", "error");
      return;
    }

    if (newPassword !== confirmPassword) {
      showToast("Passwords do not match.", "error");
      return;
    }

    setLoading(true);
    try {
      // PATCH /reset-password/changePassword?token=...
      // Body: ResetPasswordDTO
      await api.patch(`/reset-password/changePassword?token=${encodeURIComponent(token)}`, {
        password: newPassword,
        confirmPassword: confirmPassword,
      });
      setSuccess(true);
      showToast("Password reset successfully. Please log in.", "success");
    } catch (err: any) {
      console.error("Password reset confirmation failed:", err);
      const msg = err.message || err.error || "Invalid or expired token.";
      showToast(msg, "error");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="text-center py-8 animate-scale-in">
        <div className="w-16 h-16 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-8 h-8 text-emerald-500" />
        </div>
        <h3 className="text-2xl font-bold text-foreground mb-2">Password Updated!</h3>
        <p className="text-sm text-muted-foreground mb-6">
          Your credentials have been successfully updated.
        </p>
        <Link
          href="/auth/login"
          className="inline-flex items-center gap-1.5 justify-center py-2.5 px-6 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 shadow-md shadow-indigo-500/20 active:scale-95 transition-all"
        >
          Back to Login <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="glass-panel border border-border shadow-xl rounded-2xl p-8 max-w-lg mx-auto">
      {step === 1 ? (
        // Step 1: Request Token
        <div>
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <Mail className="w-5 h-5 text-indigo-500" /> Request Password Reset
            </h3>
            <Link
              href="/auth/login"
              className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="w-3 h-3" /> Back to Login
            </Link>
          </div>
          <p className="text-xs text-muted-foreground mb-6">
            Enter your registered email and select your security role to receive a verification code.
          </p>

          <form onSubmit={handleRequestReset} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-2 text-muted-foreground">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="block w-full px-3 py-2.5 bg-black/5 dark:bg-white/5 border border-border focus:ring-1 focus:ring-primary rounded-xl text-sm focus:outline-none transition-all"
                placeholder="name@example.com"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-2 text-muted-foreground">
                Your Role
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="block w-full px-3 py-2.5 bg-black/5 dark:bg-white/5 border border-border focus:ring-1 focus:ring-primary rounded-xl text-sm focus:outline-none transition-all"
              >
                <option value="CUSTOMER">Student (Customer)</option>
                <option value="SELLER">Seller</option>
                <option value="ADMIN">Administrator</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center py-2.5 px-4 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 shadow-md active:scale-95 transition-all disabled:opacity-50"
            >
              {loading ? "Requesting Reset..." : "Send Verification Token"}
            </button>
          </form>
        </div>
      ) : (
        // Step 2: Confirm Reset
        <div>
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <KeyRound className="w-5 h-5 text-indigo-500" /> Choose New Password
            </h3>
            <button
              type="button"
              onClick={() => setStep(1)}
              className="text-xs text-muted-foreground hover:text-foreground"
            >
              Change Email / Request again
            </button>
          </div>
          <p className="text-xs text-muted-foreground mb-6">
            Enter the token from your email and input a secure new password.
          </p>

          <form onSubmit={handleChangePassword} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-2 text-muted-foreground">
                Email Token *
              </label>
              <input
                type="text"
                required
                value={token}
                onChange={(e) => setToken(e.target.value)}
                className="block w-full px-3 py-2.5 bg-black/5 dark:bg-white/5 border border-border focus:ring-1 focus:ring-primary rounded-xl text-sm focus:outline-none transition-all"
                placeholder="Paste token from reset email"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-2 text-muted-foreground">
                New Password *
              </label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="block w-full px-3 py-2.5 bg-black/5 dark:bg-white/5 border border-border focus:ring-1 focus:ring-primary rounded-xl text-sm focus:outline-none transition-all"
              />
              <p className="text-[9px] text-muted-foreground mt-1">
                Must be 8-15 characters with 1 uppercase, 1 lowercase, 1 number, and 1 special character.
              </p>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-2 text-muted-foreground">
                Confirm New Password *
              </label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="block w-full px-3 py-2.5 bg-black/5 dark:bg-white/5 border border-border focus:ring-1 focus:ring-primary rounded-xl text-sm focus:outline-none transition-all"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center py-2.5 px-4 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 shadow-md active:scale-95 transition-all disabled:opacity-50"
            >
              {loading ? "Confirming Reset..." : "Reset Password"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <>
      <Header />
      <div className="flex-1 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 bg-zinc-50 dark:bg-[#030303] transition-colors duration-300">
        <div className="mx-auto w-full max-w-lg animate-scale-in">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-500 to-purple-500 bg-clip-text text-transparent">
              Reset Your Password
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Recover your HostelKart account access securely
            </p>
          </div>

          <Suspense fallback={<div className="text-center py-8">Loading...</div>}>
            <ResetPasswordContent />
          </Suspense>
        </div>
      </div>
    </>
  );
}
