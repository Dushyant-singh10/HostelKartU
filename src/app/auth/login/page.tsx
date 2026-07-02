"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useApp } from "@/lib/context";
import { api } from "@/lib/api";
import { Lock, Mail, Eye, EyeOff, ShieldAlert, Sliders, User, ArrowLeft } from "lucide-react";
import Header from "@/components/Header";

type RoleType = "CUSTOMER" | "SELLER" | "ADMIN";

export default function LoginPage() {
  const [role, setRole] = useState<RoleType>("CUSTOMER");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const router = useRouter();
  const { setUser, showToast } = useApp();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please fill in all fields");
      return;
    }
    
    setLoading(true);
    setError(null);

    const loginEndpoint = `/${role.toLowerCase()}/login`;

    try {
      const response = await api.post(loginEndpoint, { email, password });
      
      if (response.otpRequired) {
        showToast("Verification code sent to your email.", "success");
        router.push(`/auth/verify-otp?email=${encodeURIComponent(email)}&role=${role}&flow=login`);
        return;
      }
      
      // Save credentials in session helper
      api.session.setToken(response.accessToken);
      
      // Fetch full profile info depending on role
      const profileEndpoint = `/${role.toLowerCase()}/profile`;
      const profileData = await api.get(profileEndpoint);
      
      // Merge into session user
      const fullUser = {
        ...profileData,
        email,
        role,
      };
      
      setUser(fullUser);
      showToast(`Welcome back, ${profileData.firstName}!`, "success");

      // Redirect depending on role
      if (role === "ADMIN") {
        router.push("/admin/dashboard");
      } else if (role === "SELLER") {
        router.push("/seller/dashboard");
      } else {
        router.push("/customer/products");
      }
    } catch (err: any) {
      console.error("Login failed:", err);
      // Backend error format matches error envelope
      const msg = err.message || err.error || "Invalid credentials. Please try again.";
      setError(typeof msg === "object" ? Object.values(msg).join(", ") : msg);
      showToast(typeof msg === "object" ? "Validation errors occurred" : msg, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Header />
      <div className="flex-1 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 bg-zinc-50 dark:bg-[#030303] transition-colors duration-300">
        <div className="mx-auto w-full max-w-md animate-scale-in">
          {/* Back button */}
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground mb-6 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
          </Link>

          {/* Heading */}
          <div className="text-center mb-8">
            <h2 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-500 to-purple-500 bg-clip-text text-transparent">
              Log in to HostelKart
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Select your role and enter credentials to continue
            </p>
          </div>

          {/* Card */}
          <div className="glass-panel border border-border shadow-xl rounded-2xl p-8">
            {/* Role Select Tabs */}
            <div className="flex p-1 bg-black/5 dark:bg-white/5 rounded-xl mb-6">
              <button
                type="button"
                onClick={() => { setRole("CUSTOMER"); setEmail(""); setPassword(""); setError(null); }}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                  role === "CUSTOMER"
                    ? "bg-white dark:bg-zinc-800 text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <User className="w-3.5 h-3.5" /> Student
              </button>
              <button
                type="button"
                onClick={() => { setRole("SELLER"); setEmail(""); setPassword(""); setError(null); }}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                  role === "SELLER"
                    ? "bg-white dark:bg-zinc-800 text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Sliders className="w-3.5 h-3.5" /> Seller
              </button>
              <button
                type="button"
                onClick={() => { setRole("ADMIN"); setEmail(""); setPassword(""); setError(null); }}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                  role === "ADMIN"
                    ? "bg-white dark:bg-zinc-800 text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <ShieldAlert className="w-3.5 h-3.5" /> Admin
              </button>
            </div>

            {error && (
              <div className="p-3 mb-4 text-xs font-medium text-red-600 bg-red-50 dark:bg-red-950/30 dark:text-red-400 rounded-lg border border-red-200 dark:border-red-900/50">
                {error}
              </div>
            )}

            <form className="space-y-5" onSubmit={handleLogin}>
              {/* Email */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-2 text-muted-foreground">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-muted-foreground">
                    <Mail className="h-4 w-4" />
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="block w-full pl-10 pr-3 py-2.5 bg-black/5 dark:bg-white/5 border border-border focus:ring-1 focus:ring-primary rounded-xl text-sm focus:outline-none transition-all placeholder:text-muted-foreground/50"
                    placeholder="name@example.com"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Password
                  </label>
                  <Link
                    href="/auth/reset-password"
                    className="text-xs font-medium text-indigo-500 hover:text-indigo-600"
                  >
                    Forgot Password?
                  </Link>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-muted-foreground">
                    <Lock className="h-4 w-4" />
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="block w-full pl-10 pr-10 py-2.5 bg-black/5 dark:bg-white/5 border border-border focus:ring-1 focus:ring-primary rounded-xl text-sm focus:outline-none transition-all placeholder:text-muted-foreground/50"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 shadow-md shadow-indigo-500/20 active:scale-[0.98] transition-all disabled:opacity-50 disabled:pointer-events-none"
              >
                {loading ? "Logging in..." : `Login as ${role === "CUSTOMER" ? "Student" : role === "SELLER" ? "Seller" : "Admin"}`}
              </button>
            </form>

            {/* Signup Link */}
            {role !== "ADMIN" && (
              <div className="mt-6 text-center text-xs">
                <span className="text-muted-foreground">Don't have an account? </span>
                <Link
                  href="/auth/register"
                  className="font-semibold text-indigo-500 hover:text-indigo-600 underline"
                >
                  Create one now
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
