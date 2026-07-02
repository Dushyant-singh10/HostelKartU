"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/lib/context";
import { api } from "@/lib/api";
import Header from "@/components/Header";
import { Shield, MapPin, Save, Briefcase } from "lucide-react";

type TabType = "business" | "security" | "address";

export default function SellerProfilePage() {
  const { user, setUser, showToast, authLoading } = useApp();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<TabType>("business");
  const [loading, setLoading] = useState(false);

  // Business Profile Info
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [companyContact, setCompanyContact] = useState("");
  const [gst, setGst] = useState("");

  // Address info
  const [addressId, setAddressId] = useState("");
  const [addrLine, setAddrLine] = useState("");
  const [addrCity, setAddrCity] = useState("");
  const [addrState, setAddrState] = useState("");
  const [addrZip, setAddrZip] = useState("");

  // Password info
  const [prevPassword, setPrevPassword] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push("/auth/login");
      return;
    }
    if (user.role !== "SELLER") {
      router.push("/");
      return;
    }
    
    const loadSellerProfile = async () => {
      try {
        const data = await api.get("/seller/profile");
        setFirstName(data.firstName || "");
        setLastName(data.lastName || "");
        setCompanyName(data.companyName || "");
        setCompanyContact(data.companyContact || "");
        setGst(data.gst || "");

        if (data.address) {
          setAddressId(data.address.id || "");
          setAddrLine(data.address.addressLine || "");
          setAddrCity(data.address.city || "");
          setAddrState(data.address.state || "");
          setAddrZip(data.address.zipCode || "");
        }
      } catch (e) {
        console.error("Failed to load seller profile details", e);
      }
    };

    loadSellerProfile();
  }, [user, authLoading, router]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await api.patch("/seller/profile", {
        firstName,
        companyName,
        companyContact,
        gst,
      });
      setUser({ ...user, ...response.data });
      showToast("Store details updated successfully", "success");
    } catch (err: any) {
      showToast(err.message || "Failed to update store details", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addressId) return;

    setLoading(true);
    try {
      // PUT /seller/changeAddress/{id}
      await api.put(`/seller/changeAddress/${addressId}`, {
        city: addrCity,
        state: addrState,
        country: "India",
        addressLine: addrLine,
        zipCode: addrZip,
        label: "OFFICE",
      });
      showToast("Office address updated successfully", "success");
    } catch (err: any) {
      showToast(err.message || "Failed to update address", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      showToast("Passwords do not match", "error");
      return;
    }

    setLoading(true);
    try {
      await api.patch("/seller/password", {
        prevPassword,
        password,
        confirmPAssword: confirmPassword,
      });
      showToast("Password updated successfully", "success");
      setPrevPassword("");
      setPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      showToast(err.message || "Failed to change password", "error");
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user || user.role !== "SELLER") return null;

  return (
    <>
      <Header />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full animate-fade-in">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-orange-500 to-amber-500 text-white flex items-center justify-center font-bold text-2xl uppercase shadow-md">
            {firstName[0]}
            {lastName[0]}
          </div>
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-foreground">{companyName || "Merchant Store"}</h2>
            <p className="text-xs text-muted-foreground mt-1">Seller Account Hub • {user?.email}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
          {/* Tabs */}
          <div className="glass-panel border border-border rounded-2xl p-4 flex flex-col gap-1">
            <button
              onClick={() => setActiveTab("business")}
              className={`flex items-center gap-2.5 px-4 py-3 text-xs font-bold uppercase tracking-wider rounded-xl transition-all ${
                activeTab === "business"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground hover:bg-black/5 dark:hover:bg-white/5"
              }`}
            >
              <Briefcase className="w-4 h-4" /> Store Settings
            </button>
            <button
              onClick={() => setActiveTab("address")}
              className={`flex items-center gap-2.5 px-4 py-3 text-xs font-bold uppercase tracking-wider rounded-xl transition-all ${
                activeTab === "address"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground hover:bg-black/5 dark:hover:bg-white/5"
              }`}
            >
              <MapPin className="w-4 h-4" /> Office Address
            </button>
            <button
              onClick={() => setActiveTab("security")}
              className={`flex items-center gap-2.5 px-4 py-3 text-xs font-bold uppercase tracking-wider rounded-xl transition-all ${
                activeTab === "security"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground hover:bg-black/5 dark:hover:bg-white/5"
              }`}
            >
              <Shield className="w-4 h-4" /> Account Credentials
            </button>
          </div>

          {/* Tab Panes */}
          <div className="lg:col-span-3">
            {activeTab === "business" && (
              <div className="glass-panel border border-border rounded-2xl p-8">
                <h3 className="text-lg font-bold border-b border-border pb-3 mb-6">Store & Business Details</h3>
                
                <form onSubmit={handleUpdateProfile} className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">Representative Name</label>
                      <input
                        type="text"
                        required
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        className="block w-full px-3 py-2 bg-black/5 dark:bg-white/5 border border-border focus:ring-1 focus:ring-primary rounded-xl text-sm focus:outline-none transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">Company / Merchant Name</label>
                      <input
                        type="text"
                        required
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        className="block w-full px-3 py-2 bg-black/5 dark:bg-white/5 border border-border focus:ring-1 focus:ring-primary rounded-xl text-sm focus:outline-none transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">Merchant Contact</label>
                      <input
                        type="text"
                        required
                        value={companyContact}
                        onChange={(e) => setCompanyContact(e.target.value)}
                        className="block w-full px-3 py-2 bg-black/5 dark:bg-white/5 border border-border focus:ring-1 focus:ring-primary rounded-xl text-sm focus:outline-none transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">GSTIN Details</label>
                      <input
                        type="text"
                        required
                        value={gst}
                        onChange={(e) => setGst(e.target.value)}
                        className="block w-full px-3 py-2 bg-black/5 dark:bg-white/5 border border-border focus:ring-1 focus:ring-primary rounded-xl text-sm focus:outline-none transition-all"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex items-center gap-1.5 py-2.5 px-6 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 shadow-md transition-all active:scale-95 disabled:opacity-50"
                  >
                    <Save className="w-4 h-4" /> {loading ? "Updating Store..." : "Update Store Profile"}
                  </button>
                </form>
              </div>
            )}

            {activeTab === "address" && (
              <div className="glass-panel border border-border rounded-2xl p-8">
                <h3 className="text-lg font-bold border-b border-border pb-3 mb-6">Registered Office Address</h3>
                
                <form onSubmit={handleUpdateAddress} className="space-y-6 max-w-xl">
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">Street Address</label>
                      <input
                        type="text"
                        required
                        value={addrLine}
                        onChange={(e) => setAddrLine(e.target.value)}
                        className="block w-full px-3 py-2 bg-black/5 dark:bg-white/5 border border-border focus:ring-1 focus:ring-primary rounded-xl text-sm focus:outline-none transition-all"
                      />
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">City</label>
                        <input
                          type="text"
                          required
                          value={addrCity}
                          onChange={(e) => setAddrCity(e.target.value)}
                          className="block w-full px-3 py-2 bg-black/5 dark:bg-white/5 border border-border focus:ring-1 focus:ring-primary rounded-xl text-sm focus:outline-none transition-all"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">State</label>
                        <input
                          type="text"
                          required
                          value={addrState}
                          onChange={(e) => setAddrState(e.target.value)}
                          className="block w-full px-3 py-2 bg-black/5 dark:bg-white/5 border border-border focus:ring-1 focus:ring-primary rounded-xl text-sm focus:outline-none transition-all"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">Zip Code</label>
                        <input
                          type="text"
                          required
                          value={addrZip}
                          onChange={(e) => setAddrZip(e.target.value)}
                          className="block w-full px-3 py-2 bg-black/5 dark:bg-white/5 border border-border focus:ring-1 focus:ring-primary rounded-xl text-sm focus:outline-none transition-all"
                        />
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading || !addressId}
                    className="inline-flex items-center gap-1.5 py-2.5 px-6 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 shadow-md transition-all active:scale-95 disabled:opacity-50"
                  >
                    <Save className="w-4 h-4" /> {loading ? "Updating Office Address..." : "Update Office Address"}
                  </button>
                </form>
              </div>
            )}

            {activeTab === "security" && (
              <div className="glass-panel border border-border rounded-2xl p-8">
                <h3 className="text-lg font-bold border-b border-border pb-3 mb-6">Change Login Credentials</h3>

                <form onSubmit={handleUpdatePassword} className="space-y-6 max-w-md">
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">Previous Password</label>
                    <input
                      type="password"
                      required
                      value={prevPassword}
                      onChange={(e) => setPrevPassword(e.target.value)}
                      className="block w-full px-3 py-2 bg-black/5 dark:bg-white/5 border border-border focus:ring-1 focus:ring-primary rounded-xl text-sm focus:outline-none transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">New Password</label>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="block w-full px-3 py-2 bg-black/5 dark:bg-white/5 border border-border focus:ring-1 focus:ring-primary rounded-xl text-sm focus:outline-none transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">Confirm New Password</label>
                    <input
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="block w-full px-3 py-2 bg-black/5 dark:bg-white/5 border border-border focus:ring-1 focus:ring-primary rounded-xl text-sm focus:outline-none transition-all"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex items-center gap-1.5 py-2.5 px-6 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 shadow-md transition-all active:scale-95 disabled:opacity-50"
                  >
                    Change Password
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
