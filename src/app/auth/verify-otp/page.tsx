"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useApp } from "@/lib/context";
import { api } from "@/lib/api";
import { ShieldCheck, Mail, ArrowRight, RefreshCw, AlertCircle, ArrowLeft, CheckCircle2 } from "lucide-react";
import Header from "@/components/Header";

function VerifyOtpContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { setUser, showToast } = useApp();

  const email = searchParams.get("email") || "";
  const role = searchParams.get("role") || "CUSTOMER";
  const flow = searchParams.get("flow") || "signup"; // signup or login

  const [otp, setOtp] = useState<string[]>(new Array(6).fill(""));
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const [resendDisabled, setResendDisabled] = useState(true);

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Start countdown on mount or when resent
  useEffect(() => {
    if (countdown === 0) {
      setResendDisabled(false);
      return;
    }
    const timer = setTimeout(() => {
      setCountdown((prev) => prev - 1);
    }, 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  // Focus the first input box on load
  useEffect(() => {
    if (inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, []);

  const handleChange = (element: HTMLInputElement, index: number) => {
    const value = element.value.replace(/[^0-9]/g, ""); // Allow digits only
    const newOtp = [...otp];
    newOtp[index] = value.substring(value.length - 1); // Only store last digit
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5 && inputRefs.current[index + 1]) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === "Backspace") {
      if (!otp[index] && index > 0 && inputRefs.current[index - 1]) {
        // Clear previous box and focus it
        const newOtp = [...otp];
        newOtp[index - 1] = "";
        setOtp(newOtp);
        inputRefs.current[index - 1]?.focus();
      } else {
        // Clear current box
        const newOtp = [...otp];
        newOtp[index] = "";
        setOtp(newOtp);
      }
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData("text").trim().replace(/[^0-9]/g, "");
    if (pasteData.length === 6) {
      const newOtp = pasteData.split("");
      setOtp(newOtp);
      inputRefs.current[5]?.focus();
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    const otpCode = otp.join("");
    if (otpCode.length !== 6) {
      setError("Please enter the complete 6-digit code");
      return;
    }

    setLoading(true);
    setError(null);

    const endpoint = flow === "signup" ? "/user/verify-signup-otp" : "/user/verify-login-otp";
    const payload = { email, role, otp: otpCode };

    try {
      const response = await api.post(endpoint, payload);
      
      // Auto-authenticate & set token
      api.session.setToken(response.accessToken);

      // Fetch user profile info
      const profileEndpoint = `/${role.toLowerCase()}/profile`;
      const profileData = await api.get(profileEndpoint);
      
      const fullUser = {
        ...profileData,
        email,
        role,
      };

      setUser(fullUser);
      setSuccess(true);
      showToast(flow === "signup" ? "Account activated successfully!" : "Logged in successfully!", "success");

      // Redirect based on role
      setTimeout(() => {
        if (role === "ADMIN") {
          router.push("/admin/dashboard");
        } else if (role === "SELLER") {
          router.push("/seller/dashboard");
        } else {
          router.push("/customer/products");
        }
      }, 1500);

    } catch (err: any) {
      console.error("Verification failed:", err);
      const msg = err.message || err.error || "Verification failed. Please try again.";
      setError(typeof msg === "object" ? Object.values(msg).join(", ") : msg);
      showToast("OTP Verification failed", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (resendDisabled) return;

    setResending(true);
    setError(null);
    try {
      const endpoint = flow === "signup" ? "/resendToken" : "/user/resend-login-otp";
      await api.post(endpoint, { email, role });
      showToast("Verification code resent to your email.", "success");
      setCountdown(60);
      setResendDisabled(true);
      // Clear inputs
      setOtp(new Array(6).fill(""));
      inputRefs.current[0]?.focus();
    } catch (err: any) {
      console.error("Resend failed:", err);
      const msg = err.message || err.error || "Failed to resend code. Please try again.";
      setError(typeof msg === "object" ? Object.values(msg).join(", ") : msg);
      showToast(typeof msg === "string" ? msg : "Failed to resend OTP", "error");
    } finally {
      setResending(false);
    }
  };

  if (success) {
    return (
      <div className="text-center py-8 animate-scale-in">
        <div className="w-16 h-16 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 className="w-8 h-8 text-emerald-500 animate-bounce" />
        </div>
        <h3 className="text-2xl font-bold text-foreground mb-2">Verification Successful!</h3>
        <p className="text-sm text-muted-foreground mb-6">
          Setting up your session. Redirecting to your dashboard...
        </p>
        <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
      </div>
    );
  }

  return (
    <div className="glass-panel border border-border shadow-xl rounded-2xl p-8 max-w-md w-full mx-auto">
      {/* Title */}
      <div className="text-center mb-6">
        <h3 className="text-xl font-bold text-foreground flex items-center justify-center gap-2">
          <ShieldCheck className="w-6 h-6 text-indigo-500" /> Confirm Verification Code
        </h3>
        <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
          We sent a 6-digit code to <span className="font-semibold text-foreground">{email}</span>. Code expires in 5 minutes.
        </p>
      </div>

      {error && (
        <div className="p-3 mb-5 text-xs font-medium text-red-600 bg-red-50 dark:bg-red-950/30 dark:text-red-400 rounded-lg border border-red-200 dark:border-red-900/50 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Verification inputs */}
      <form onSubmit={handleVerify} className="space-y-6">
        <div className="flex justify-between gap-2 max-w-[280px] mx-auto">
          {otp.map((data, index) => (
            <input
              key={index}
              type="text"
              name="otp-input"
              maxLength={1}
              ref={(el) => { inputRefs.current[index] = el; }}
              value={data}
              onChange={(e) => handleChange(e.target, index)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              onPaste={handlePaste}
              className="w-10 h-12 text-center text-lg font-bold bg-black/5 dark:bg-white/5 border border-border focus:ring-1 focus:ring-primary focus:border-primary rounded-xl focus:outline-none transition-all placeholder:text-muted-foreground/30 shadow-inner"
              disabled={loading}
              placeholder="-"
            />
          ))}
        </div>

        <button
          type="submit"
          disabled={loading || otp.some(v => v === "")}
          className="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 shadow-md shadow-indigo-500/20 active:scale-[0.98] transition-all disabled:opacity-50 disabled:pointer-events-none"
        >
          {loading ? "Verifying..." : "Verify Code"}
        </button>
      </form>

      {/* Resend and back actions */}
      <div className="mt-6 pt-6 border-t border-border flex flex-col items-center gap-4 text-xs">
        <button
          type="button"
          onClick={handleResend}
          disabled={resendDisabled || resending}
          className="font-semibold text-indigo-500 hover:text-indigo-600 flex items-center gap-1.5 transition-colors disabled:opacity-50 disabled:pointer-events-none"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${resending ? "animate-spin" : ""}`} />
          {resending ? "Resending..." : resendDisabled ? `Resend Code in ${countdown}s` : "Resend Code"}
        </button>

        <Link
          href="/auth/login"
          className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Login
        </Link>
      </div>
    </div>
  );
}

export default function VerifyOtpPage() {
  return (
    <>
      <Header />
      <div className="flex-1 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 bg-zinc-50 dark:bg-[#030303] transition-colors duration-300">
        <div className="mx-auto w-full max-w-md animate-scale-in">
          <Suspense fallback={<div className="text-center py-8">Loading verification panel...</div>}>
            <VerifyOtpContent />
          </Suspense>
        </div>
      </div>
    </>
  );
}
