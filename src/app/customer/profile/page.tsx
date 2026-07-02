"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/lib/context";
import { api, Address } from "@/lib/api";
import Header from "@/components/Header";
import { User, Shield, MapPin, Plus, Trash, Edit2, Check, X, Camera, Save } from "lucide-react";

type TabType = "personal" | "security" | "addresses";

export default function CustomerProfilePage() {
  const { user, setUser, showToast, authLoading } = useApp();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<TabType>("personal");
  const [profileLoading, setProfileLoading] = useState(false);
  const [addressLoading, setAddressLoading] = useState(false);

  // Personal Info form
  const [firstName, setFirstName] = useState("");
  const [middleName, setMiddleName] = useState("");
  const [lastName, setLastName] = useState("");
  const [contact, setContact] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  // Password Form
  const [prevPassword, setPrevPassword] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Address State
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);
  const [isAddingAddress, setIsAddingAddress] = useState(false);

  // Address Inputs
  const [addrCity, setAddrCity] = useState("");
  const [addrState, setAddrState] = useState("");
  const [addrLine, setAddrLine] = useState("");
  const [addrZip, setAddrZip] = useState("");
  const [addrLabel, setAddrLabel] = useState<"HOME" | "OFFICE" | "OTHER">("HOME");

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push("/auth/login");
      return;
    }
    if (user.role !== "CUSTOMER") {
      router.push("/");
      return;
    }
    // Set initial form states
    setFirstName(user.firstName || "");
    setMiddleName(user.middleName || "");
    setLastName(user.lastName || "");
    setContact(user.contact || "");
    setImagePreview(user.image || null);

    loadAddresses();
  }, [user, authLoading]);

  const loadAddresses = async () => {
    try {
      const data = await api.get("/customer/addresses");
      setAddresses(data || []);
    } catch (e) {
      console.error("Failed to load addresses", e);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileLoading(true);
    try {
      // 1. Update text profile info
      const patchData = { firstName, middleName, lastName, contact };
      const response = await api.patch("/customer/profile", patchData);
      
      const updatedUser = { ...user, ...response.data };

      // 2. Upload image if selected
      if (imageFile) {
        const formData = new FormData();
        formData.append("image", imageFile);
        
        await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"}/customer/profile/image`, {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${api.session.getToken()}`,
          },
          credentials: "include",
          body: formData,
        });
        
        // Update mock or local image pointer
        updatedUser.image = imagePreview;
        showToast("Profile and image updated successfully", "success");
      } else {
        showToast("Profile details updated successfully", "success");
      }

      setUser(updatedUser);
    } catch (err: any) {
      console.error(err);
      showToast(err.message || "Failed to update profile", "error");
    } finally {
      setProfileLoading(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      showToast("New passwords do not match", "error");
      return;
    }

    setProfileLoading(true);
    try {
      // Note the capital A in confirmPAssword from backend contract
      await api.patch("/customer/updatePassword", {
        prevPassword,
        password,
        confirmPAssword: confirmPassword,
      });
      showToast("Password changed successfully", "success");
      setPrevPassword("");
      setPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      console.error(err);
      const msg = err.message?.confirmPAssword || err.message || "Failed to change password.";
      showToast(msg, "error");
    } finally {
      setProfileLoading(false);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        showToast("File size too large (max 5MB)", "error");
        return;
      }
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // --- Address Management ---
  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addrCity || !addrState || !addrLine || !addrZip) {
      showToast("Please fill in all address fields", "error");
      return;
    }
    
    setAddressLoading(true);
    const payload = {
      city: addrCity,
      state: addrState,
      country: "India",
      addressLine: addrLine,
      zipCode: addrZip,
      label: addrLabel,
    };

    try {
      if (editingAddressId) {
        // Edit address
        await api.patch(`/customer/address/${editingAddressId}`, payload);
        showToast("Address updated successfully", "success");
      } else {
        // Add new address
        const newAddr = await api.post("/customer/address", payload);
        showToast("New address added successfully", "success");
      }
      resetAddressForm();
      loadAddresses();
    } catch (err: any) {
      showToast(err.message || "Failed to save address", "error");
    } finally {
      setAddressLoading(false);
    }
  };

  const startEditAddress = (addr: Address) => {
    setEditingAddressId(addr.id);
    setAddrCity(addr.city);
    setAddrState(addr.state);
    setAddrLine(addr.addressLine);
    setAddrZip(addr.zipCode);
    setAddrLabel(addr.label);
    setIsAddingAddress(true);
  };

  const handleDeleteAddress = async (id: string) => {
    if (!confirm("Are you sure you want to delete this address?")) return;
    setAddressLoading(true);
    try {
      await api.delete(`/customer/address/${id}`);
      showToast("Address deleted successfully", "success");
      loadAddresses();
    } catch (err: any) {
      showToast(err.message || "Failed to delete address", "error");
    } finally {
      setAddressLoading(false);
    }
  };

  const resetAddressForm = () => {
    setEditingAddressId(null);
    setAddrCity("");
    setAddrState("");
    setAddrLine("");
    setAddrZip("");
    setAddrLabel("HOME");
    setIsAddingAddress(false);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user || user.role !== "CUSTOMER") return null;

  return (
    <>
      <Header />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full animate-fade-in">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 text-white flex items-center justify-center font-bold text-2xl uppercase shadow-md">
            {user.firstName[0]}
            {user.lastName[0]}
          </div>
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-foreground">{user.firstName} {user.lastName}</h2>
            <p className="text-xs text-muted-foreground mt-1">Student Account • {user.email}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
          {/* Side Tabs */}
          <div className="glass-panel border border-border rounded-2xl p-4 flex flex-col gap-1">
            <button
              onClick={() => setActiveTab("personal")}
              className={`flex items-center gap-2.5 px-4 py-3 text-xs font-bold uppercase tracking-wider rounded-xl transition-all ${
                activeTab === "personal"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground hover:bg-black/5 dark:hover:bg-white/5"
              }`}
            >
              <User className="w-4 h-4" /> Personal Information
            </button>
            <button
              onClick={() => setActiveTab("security")}
              className={`flex items-center gap-2.5 px-4 py-3 text-xs font-bold uppercase tracking-wider rounded-xl transition-all ${
                activeTab === "security"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground hover:bg-black/5 dark:hover:bg-white/5"
              }`}
            >
              <Shield className="w-4 h-4" /> Security & Password
            </button>
            <button
              onClick={() => setActiveTab("addresses")}
              className={`flex items-center gap-2.5 px-4 py-3 text-xs font-bold uppercase tracking-wider rounded-xl transition-all ${
                activeTab === "addresses"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground hover:bg-black/5 dark:hover:bg-white/5"
              }`}
            >
              <MapPin className="w-4 h-4" /> Address Book
            </button>
          </div>

          {/* Main pane */}
          <div className="lg:col-span-3">
            {activeTab === "personal" && (
              <div className="glass-panel border border-border rounded-2xl p-8">
                <h3 className="text-lg font-bold border-b border-border pb-3 mb-6">Personal Profile Details</h3>
                
                <form onSubmit={handleUpdateProfile} className="space-y-6">
                  {/* Photo picker */}
                  <div className="flex items-center gap-6">
                    <div className="relative group">
                      <div className="w-24 h-24 rounded-full overflow-hidden bg-zinc-200 dark:bg-zinc-800 border-2 border-border shadow-inner">
                        {imagePreview ? (
                          <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center font-bold text-3xl uppercase text-muted-foreground">
                            {user.firstName[0]}
                          </div>
                        )}
                      </div>
                      <label className="absolute bottom-0 right-0 bg-primary text-white p-1.5 rounded-full shadow-md cursor-pointer hover:opacity-90 active:scale-95 transition-all">
                        <Camera className="w-4 h-4" />
                        <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                      </label>
                    </div>
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Profile Picture</h4>
                      <p className="text-[10px] text-muted-foreground mt-1 max-w-xs leading-relaxed">
                        Max size 5MB. Supports JPEG, PNG, and BMP formats.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">First Name</label>
                      <input
                        type="text"
                        required
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        className="block w-full px-3 py-2 bg-black/5 dark:bg-white/5 border border-border focus:ring-1 focus:ring-primary rounded-xl text-sm focus:outline-none transition-all"
                      />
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
                      <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">Last Name</label>
                      <input
                        type="text"
                        required
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        className="block w-full px-3 py-2 bg-black/5 dark:bg-white/5 border border-border focus:ring-1 focus:ring-primary rounded-xl text-sm focus:outline-none transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">Mobile Contact *</label>
                    <input
                      type="text"
                      required
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      className="block w-full max-w-sm px-3 py-2 bg-black/5 dark:bg-white/5 border border-border focus:ring-1 focus:ring-primary rounded-xl text-sm focus:outline-none transition-all"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={profileLoading}
                    className="inline-flex items-center gap-1.5 py-2.5 px-6 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 shadow-md transition-all active:scale-95 disabled:opacity-50"
                  >
                    <Save className="w-4 h-4" /> {profileLoading ? "Saving changes..." : "Save Profile Info"}
                  </button>
                </form>
              </div>
            )}

            {activeTab === "security" && (
              <div className="glass-panel border border-border rounded-2xl p-8">
                <h3 className="text-lg font-bold border-b border-border pb-3 mb-6">Security & Password Credentials</h3>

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
                    disabled={profileLoading}
                    className="inline-flex items-center gap-1.5 py-2.5 px-6 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 shadow-md transition-all active:scale-95 disabled:opacity-50"
                  >
                    Change Password
                  </button>
                </form>
              </div>
            )}

            {activeTab === "addresses" && (
              <div className="glass-panel border border-border rounded-2xl p-8">
                <div className="flex justify-between items-center border-b border-border pb-3 mb-6">
                  <h3 className="text-lg font-bold">Delivery Address Book</h3>
                  {!isAddingAddress && (
                    <button
                      onClick={() => setIsAddingAddress(true)}
                      className="inline-flex items-center gap-1.5 py-2 px-4 rounded-xl text-xs font-bold uppercase tracking-wider text-white bg-indigo-600 hover:bg-indigo-500 shadow-sm transition-all"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Address
                    </button>
                  )}
                </div>

                {isAddingAddress ? (
                  // Address form (Add/Edit)
                  <form onSubmit={handleSaveAddress} className="space-y-6 max-w-xl animate-scale-in">
                    <h4 className="text-sm font-bold text-primary flex items-center gap-1.5">
                      {editingAddressId ? <Edit2 className="w-4 h-4" /> : <Plus className="w-4 h-4" />}{" "}
                      {editingAddressId ? "Edit Address Details" : "Add New Delivery Address"}
                    </h4>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">Street AddressLine *</label>
                        <input
                          type="text"
                          required
                          value={addrLine}
                          onChange={(e) => setAddrLine(e.target.value)}
                          className="block w-full px-3 py-2 bg-black/5 dark:bg-white/5 border border-border focus:ring-1 focus:ring-primary rounded-xl text-sm focus:outline-none transition-all"
                          placeholder="Room 304, Hostel B, campus"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">City *</label>
                        <input
                          type="text"
                          required
                          value={addrCity}
                          onChange={(e) => setAddrCity(e.target.value)}
                          className="block w-full px-3 py-2 bg-black/5 dark:bg-white/5 border border-border focus:ring-1 focus:ring-primary rounded-xl text-sm focus:outline-none transition-all"
                          placeholder="New Delhi"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">State *</label>
                          <input
                            type="text"
                            required
                            value={addrState}
                            onChange={(e) => setAddrState(e.target.value)}
                            className="block w-full px-3 py-2 bg-black/5 dark:bg-white/5 border border-border focus:ring-1 focus:ring-primary rounded-xl text-sm focus:outline-none transition-all"
                            placeholder="Delhi"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">Zip Code *</label>
                          <input
                            type="text"
                            required
                            value={addrZip}
                            onChange={(e) => setAddrZip(e.target.value)}
                            className="block w-full px-3 py-2 bg-black/5 dark:bg-white/5 border border-border focus:ring-1 focus:ring-primary rounded-xl text-sm focus:outline-none transition-all"
                            placeholder="110024"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">Label Address *</label>
                        <select
                          value={addrLabel}
                          onChange={(e) => setAddrLabel(e.target.value as any)}
                          className="block w-full px-3 py-2 bg-black/5 dark:bg-white/5 border border-border focus:ring-1 focus:ring-primary rounded-xl text-sm focus:outline-none transition-all"
                        >
                          <option value="HOME">HOME (e.g. Hostel)</option>
                          <option value="OFFICE">OFFICE (e.g. Department)</option>
                          <option value="OTHER">OTHER</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="submit"
                        disabled={addressLoading}
                        className="inline-flex items-center gap-1 py-2 px-5 rounded-xl text-xs font-bold uppercase tracking-wider text-white bg-indigo-600 hover:bg-indigo-500 shadow-sm transition-all"
                      >
                        <Check className="w-3.5 h-3.5" /> {editingAddressId ? "Update Address" : "Save Address"}
                      </button>
                      <button
                        type="button"
                        onClick={resetAddressForm}
                        className="inline-flex items-center gap-1 py-2 px-5 rounded-xl text-xs font-bold uppercase tracking-wider text-muted-foreground bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 transition-all"
                      >
                        <X className="w-3.5 h-3.5" /> Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  // Address listing
                  <div className="space-y-4">
                    {addresses.length === 0 ? (
                      <div className="text-center py-10 text-xs text-muted-foreground border border-dashed border-border rounded-xl">
                        No addresses created yet. Add one for quick checkout!
                      </div>
                    ) : (
                      addresses.map((addr) => (
                        <div
                          key={addr.id}
                          className="flex justify-between items-start p-4 border border-border rounded-xl hover:border-indigo-500/20 transition-all bg-card shadow-sm"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] font-bold tracking-wider uppercase bg-indigo-500/10 text-indigo-500 px-2 py-0.5 rounded">
                                {addr.label}
                              </span>
                              <span className="text-xs font-semibold text-muted-foreground">{addr.zipCode}</span>
                            </div>
                            <p className="text-sm font-medium mt-2 text-foreground">{addr.addressLine}</p>
                            <p className="text-xs text-muted-foreground mt-0.5">{addr.city}, {addr.state}, {addr.country}</p>
                          </div>
                          <div className="flex gap-2.5">
                            <button
                              onClick={() => startEditAddress(addr)}
                              className="p-2 text-muted-foreground hover:text-indigo-500 transition-colors"
                              title="Edit Address"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteAddress(addr.id)}
                              className="p-2 text-muted-foreground hover:text-rose-500 transition-colors"
                              title="Delete Address"
                            >
                              <Trash className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
