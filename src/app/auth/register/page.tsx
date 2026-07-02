"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useApp } from "@/lib/context";
import { api } from "@/lib/api";
import { Mail, Lock, User, Phone, Briefcase, FileText, MapPin, ArrowLeft, CheckCircle, AlertCircle } from "lucide-react";
import Header from "@/components/Header";

// Regex patterns from guide
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,15}$/;
const PHONE_REGEX = /^[6-9]\d{9}$/;
const GST_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[A-Z0-9]{3}$/;

type RegRole = "CUSTOMER" | "SELLER";

export default function RegisterPage() {
  const [role, setRole] = useState<RegRole>("CUSTOMER");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Shared inputs
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [middleName, setMiddleName] = useState("");
  const [lastName, setLastName] = useState("");

  // Customer specific
  const [contact, setContact] = useState("");

  // Seller specific
  const [companyName, setCompanyName] = useState("");
  const [companyContact, setCompanyContact] = useState("");
  const [gst, setGst] = useState("");
  
  // Seller address
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [addressLine, setAddressLine] = useState("");
  const [zipCode, setZipCode] = useState("");

  const router = useRouter();
  const { showToast } = useApp();

  const validate = (): boolean => {
    const errs: Record<string, string> = {};

    // Validate email
    if (!email) errs.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(email)) errs.email = "Invalid email format";

    // Validate names
    if (!firstName) errs.firstName = "First name is required";
    if (!lastName) errs.lastName = "Last name is required";

    // Validate password
    if (!password) errs.password = "Password is required";
    else if (!PASSWORD_REGEX.test(password)) {
      errs.password = "Password must be 8-15 characters with 1 uppercase, 1 lowercase, 1 digit, and 1 special character.";
    }

    // Validate confirm password
    if (password !== confirmPassword) {
      errs.confirmPassword = "Passwords do not match";
    }

    if (role === "CUSTOMER") {
      // Validate customer phone
      if (!contact) errs.contact = "Contact number is required";
      else if (!PHONE_REGEX.test(contact)) errs.contact = "Must be a valid 10-digit Indian phone number (starting 6-9)";
    } else {
      // Validate seller details
      if (!companyName) errs.companyName = "Company name is required";
      
      if (!companyContact) errs.companyContact = "Company contact is required";
      else if (!PHONE_REGEX.test(companyContact)) errs.companyContact = "Must be a valid 10-digit Indian phone number";
      
      if (!gst) errs.gst = "GST identification number is required";
      else if (!GST_REGEX.test(gst)) errs.gst = "Must be a valid GSTIN format (e.g. 07AAAAA1111A1Z1)";

      // Seller address
      if (!city) errs.city = "City is required";
      if (!state) errs.state = "State is required";
      if (!addressLine) errs.addressLine = "Address line is required";
      if (!zipCode) errs.zipCode = "Zip code is required";
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);

    const payload: any = {
      email,
      password,
      confirmPassword,
      firstName,
      middleName: middleName || undefined,
      lastName,
    };

    if (role === "CUSTOMER") {
      payload.contact = contact;
    } else {
      payload.companyName = companyName;
      payload.companyContact = companyContact;
      payload.gst = gst;
      payload.address = {
        city,
        state,
        country: "India",
        addressLine,
        zipCode,
        label: "OFFICE",
      };
    }

    const regEndpoint = `/${role.toLowerCase()}/register`;

    try {
      const response = await api.post(regEndpoint, payload);
      showToast(response.message || "Registration successful! Activation code sent.", "success");
      // Redirect to activate with prefilled email
      router.push(`/auth/activate?email=${encodeURIComponent(email)}&role=${role}`);
    } catch (err: any) {
      console.error("Registration failed:", err);
      const msg = err.message || err.error || "Registration failed. Please check details.";
      if (typeof msg === "object") {
        setErrors(msg);
        showToast("Validation errors occurred. Please review form.", "error");
      } else {
        showToast(msg, "error");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Header />
      <div className="flex-1 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 bg-zinc-50 dark:bg-[#030303] transition-colors duration-300">
        <div className="mx-auto w-full max-w-2xl animate-scale-in">
          {/* Back button */}
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground mb-6 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
          </Link>

          <div className="text-center mb-8">
            <h2 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-500 to-purple-500 bg-clip-text text-transparent">
              Create an Account
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Sign up as a Student to buy products, or as a Seller to trade items
            </p>
          </div>

          <div className="glass-panel border border-border shadow-xl rounded-2xl p-8">
            {/* Role selection */}
            <div className="flex p-1 bg-black/5 dark:bg-white/5 rounded-xl mb-8 max-w-md mx-auto">
              <button
                type="button"
                onClick={() => { setRole("CUSTOMER"); setErrors({}); }}
                className={`flex-1 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                  role === "CUSTOMER"
                    ? "bg-white dark:bg-zinc-800 text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Join as Student (Customer)
              </button>
              <button
                type="button"
                onClick={() => { setRole("SELLER"); setErrors({}); }}
                className={`flex-1 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                  role === "SELLER"
                    ? "bg-white dark:bg-zinc-800 text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Join as Seller
              </button>
            </div>

            <form onSubmit={handleRegister} className="space-y-6">
              {/* Profile/Names Section */}
              <div>
                <h3 className="text-sm font-semibold uppercase tracking-wider text-indigo-500 mb-4 flex items-center gap-1.5 border-b border-border pb-1">
                  <User className="w-4 h-4" /> Personal Information
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">First Name *</label>
                    <input
                      type="text"
                      required
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      className={`block w-full px-3 py-2 bg-black/5 dark:bg-white/5 border ${errors.firstName ? "border-red-500" : "border-border"} focus:ring-1 focus:ring-primary rounded-xl text-sm focus:outline-none transition-all`}
                    />
                    {errors.firstName && <p className="text-[10px] text-red-500 mt-1">{errors.firstName}</p>}
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">Middle Name</label>
                    <input
                      type="text"
                      value={middleName}
                      onChange={(e) => setMiddleName(e.target.value)}
                      className="block w-full px-3 py-2 bg-black/5 dark:bg-white/5 border border-border focus:ring-1 focus:ring-primary rounded-xl text-sm focus:outline-none transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">Last Name *</label>
                    <input
                      type="text"
                      required
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className={`block w-full px-3 py-2 bg-black/5 dark:bg-white/5 border ${errors.lastName ? "border-red-500" : "border-border"} focus:ring-1 focus:ring-primary rounded-xl text-sm focus:outline-none transition-all`}
                    />
                    {errors.lastName && <p className="text-[10px] text-red-500 mt-1">{errors.lastName}</p>}
                  </div>
                </div>
              </div>

              {/* Account Credentials */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">Email Address *</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-muted-foreground">
                      <Mail className="w-4 h-4" />
                    </div>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={`block w-full pl-10 pr-3 py-2 bg-black/5 dark:bg-white/5 border ${errors.email ? "border-red-500" : "border-border"} focus:ring-1 focus:ring-primary rounded-xl text-sm focus:outline-none transition-all`}
                      placeholder="user@example.com"
                    />
                  </div>
                  {errors.email && <p className="text-[10px] text-red-500 mt-1">{errors.email}</p>}
                </div>

                {role === "CUSTOMER" && (
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">Contact Number *</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-muted-foreground">
                        <Phone className="w-4 h-4" />
                      </div>
                      <input
                        type="text"
                        required
                        value={contact}
                        onChange={(e) => setContact(e.target.value)}
                        className={`block w-full pl-10 pr-3 py-2 bg-black/5 dark:bg-white/5 border ${errors.contact ? "border-red-500" : "border-border"} focus:ring-1 focus:ring-primary rounded-xl text-sm focus:outline-none transition-all`}
                        placeholder="9876543210"
                      />
                    </div>
                    {errors.contact && <p className="text-[10px] text-red-500 mt-1">{errors.contact}</p>}
                  </div>
                )}
              </div>

              {/* Password Section */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">Password *</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-muted-foreground">
                      <Lock className="w-4 h-4" />
                    </div>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className={`block w-full pl-10 pr-3 py-2 bg-black/5 dark:bg-white/5 border ${errors.password ? "border-red-500" : "border-border"} focus:ring-1 focus:ring-primary rounded-xl text-sm focus:outline-none transition-all`}
                    />
                  </div>
                  {errors.password ? (
                    <p className="text-[10px] text-red-500 mt-1">{errors.password}</p>
                  ) : (
                    <p className="text-[9px] text-muted-foreground mt-1">
                      8-15 chars, 1 uppercase, 1 lowercase, 1 number, 1 special char.
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">Confirm Password *</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-muted-foreground">
                      <Lock className="w-4 h-4" />
                    </div>
                    <input
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className={`block w-full pl-10 pr-3 py-2 bg-black/5 dark:bg-white/5 border ${errors.confirmPassword ? "border-red-500" : "border-border"} focus:ring-1 focus:ring-primary rounded-xl text-sm focus:outline-none transition-all`}
                    />
                  </div>
                  {errors.confirmPassword && <p className="text-[10px] text-red-500 mt-1">{errors.confirmPassword}</p>}
                </div>
              </div>

              {/* Seller Specific Company / Address sections */}
              {role === "SELLER" && (
                <div className="space-y-6 pt-4 border-t border-border">
                  {/* Company Info */}
                  <div>
                    <h3 className="text-sm font-semibold uppercase tracking-wider text-indigo-500 mb-4 flex items-center gap-1.5 border-b border-border pb-1">
                      <Briefcase className="w-4 h-4" /> Business Information
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">Company Name *</label>
                        <input
                          type="text"
                          required
                          value={companyName}
                          onChange={(e) => setCompanyName(e.target.value)}
                          className="block w-full px-3 py-2 bg-black/5 dark:bg-white/5 border border-border focus:ring-1 focus:ring-primary rounded-xl text-sm focus:outline-none transition-all"
                          placeholder="Alpha Retailers"
                        />
                        {errors.companyName && <p className="text-[10px] text-red-500 mt-1">{errors.companyName}</p>}
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">Company Contact *</label>
                        <input
                          type="text"
                          required
                          value={companyContact}
                          onChange={(e) => setCompanyContact(e.target.value)}
                          className="block w-full px-3 py-2 bg-black/5 dark:bg-white/5 border border-border focus:ring-1 focus:ring-primary rounded-xl text-sm focus:outline-none transition-all"
                          placeholder="9876543211"
                        />
                        {errors.companyContact && <p className="text-[10px] text-red-500 mt-1">{errors.companyContact}</p>}
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">GSTIN Number *</label>
                        <input
                          type="text"
                          required
                          value={gst}
                          onChange={(e) => setGst(e.target.value)}
                          className="block w-full px-3 py-2 bg-black/5 dark:bg-white/5 border border-border focus:ring-1 focus:ring-primary rounded-xl text-sm focus:outline-none transition-all"
                          placeholder="07AAAAA1111A1Z1"
                        />
                        {errors.gst && <p className="text-[10px] text-red-500 mt-1">{errors.gst}</p>}
                      </div>
                    </div>
                  </div>

                  {/* Company Address */}
                  <div>
                    <h3 className="text-sm font-semibold uppercase tracking-wider text-indigo-500 mb-4 flex items-center gap-1.5 border-b border-border pb-1">
                      <MapPin className="w-4 h-4" /> Office Address
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">Street Address *</label>
                        <input
                          type="text"
                          required
                          value={addressLine}
                          onChange={(e) => setAddressLine(e.target.value)}
                          className="block w-full px-3 py-2 bg-black/5 dark:bg-white/5 border border-border focus:ring-1 focus:ring-primary rounded-xl text-sm focus:outline-none transition-all"
                          placeholder="Building 5A, BKC"
                        />
                        {errors.addressLine && <p className="text-[10px] text-red-500 mt-1">{errors.addressLine}</p>}
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">City *</label>
                        <input
                          type="text"
                          required
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          className="block w-full px-3 py-2 bg-black/5 dark:bg-white/5 border border-border focus:ring-1 focus:ring-primary rounded-xl text-sm focus:outline-none transition-all"
                          placeholder="Mumbai"
                        />
                        {errors.city && <p className="text-[10px] text-red-500 mt-1">{errors.city}</p>}
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">State *</label>
                          <input
                            type="text"
                            required
                            value={state}
                            onChange={(e) => setState(e.target.value)}
                            className="block w-full px-3 py-2 bg-black/5 dark:bg-white/5 border border-border focus:ring-1 focus:ring-primary rounded-xl text-sm focus:outline-none transition-all"
                            placeholder="MH"
                          />
                          {errors.state && <p className="text-[10px] text-red-500 mt-1">{errors.state}</p>}
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">Zip Code *</label>
                          <input
                            type="text"
                            required
                            value={zipCode}
                            onChange={(e) => setZipCode(e.target.value)}
                            className="block w-full px-3 py-2 bg-black/5 dark:bg-white/5 border border-border focus:ring-1 focus:ring-primary rounded-xl text-sm focus:outline-none transition-all"
                            placeholder="400051"
                          />
                          {errors.zipCode && <p className="text-[10px] text-red-500 mt-1">{errors.zipCode}</p>}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Submit */}
              <div className="pt-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 shadow-md shadow-indigo-500/20 active:scale-[0.98] transition-all disabled:opacity-50 disabled:pointer-events-none"
                >
                  {loading ? "Registering..." : `Sign Up as ${role === "CUSTOMER" ? "Student" : "Seller"}`}
                </button>
              </div>
            </form>

            {/* Login link */}
            <div className="mt-6 text-center text-xs border-t border-border pt-6">
              <span className="text-muted-foreground">Already have an account? </span>
              <Link
                href="/auth/login"
                className="font-semibold text-indigo-500 hover:text-indigo-600 underline"
              >
                Log in here
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
