"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/lib/context";
import { api, User, Product } from "@/lib/api";
import Header from "@/components/Header";
import { Users, ShieldAlert, CheckCircle, XCircle, Sliders, ToggleLeft, ToggleRight, Search, ClipboardList } from "lucide-react";
import Link from "next/link";

type TabType = "sellers" | "customers" | "products";

export default function AdminDashboard() {
  const { user, showToast, authLoading } = useApp();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<TabType>("sellers");
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // Data lists
  const [sellers, setSellers] = useState<User[]>([]);
  const [customers, setCustomers] = useState<User[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  // Search query
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push("/auth/login");
      return;
    }
    if (user.role !== "ADMIN") {
      router.push("/");
      showToast("Access restricted to Admins", "error");
      return;
    }

    loadData();
  }, [user, activeTab, authLoading]);

  const loadData = async () => {
    setLoading(true);
    try {
      if (activeTab === "sellers") {
        const res = await api.get("/admin/sellers");
        setSellers(res?.data?.content || []);
      } else if (activeTab === "customers") {
        const res = await api.get("/admin/customers");
        setCustomers(res?.data?.content || []);
      } else if (activeTab === "products") {
        const res = await api.get("/admin/products");
        setProducts(res?.data?.content || []);
      }
    } catch (e) {
      console.error("Failed to load admin panel data", e);
      showToast("Failed to retrieve system details", "error");
    } finally {
      setLoading(false);
    }
  };

  const toggleUserActivation = async (targetUser: User) => {
    setActionLoading(targetUser.id);
    const rolePath = targetUser.role.toLowerCase();
    const action = targetUser.active ? "deactivate" : "activate";
    
    try {
      // PATCH /admin/customer/{id}/activate or /admin/seller/{id}/deactivate
      await api.patch(`/admin/${rolePath}/${targetUser.id}/${action}`);
      showToast(`${targetUser.role} account ${action}d successfully`, "success");
      loadData();
    } catch (err: any) {
      showToast(err.message || `Failed to ${action} account`, "error");
    } finally {
      setActionLoading(null);
    }
  };

  const toggleProductActivation = async (prod: Product) => {
    setActionLoading(prod.id);
    const action = prod.active ? "deactivate" : "activate";
    
    try {
      // PUT /admin/products/{productId}/activate or deactivate
      await api.put(`/admin/products/${prod.id}/${action}`);
      showToast(`Product listing ${action}d successfully`, "success");
      loadData();
    } catch (err: any) {
      showToast(err.message || `Failed to ${action} product`, "error");
    } finally {
      setActionLoading(null);
    }
  };

  if (authLoading || !user || user.role !== "ADMIN") {
    return (
      <div className="flex items-center justify-center min-h-screen bg-zinc-50 dark:bg-[#030303]">
        <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  // Filters search locally
  const filteredSellers = sellers.filter((s) =>
    s.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.companyName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.firstName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredCustomers = customers.filter((c) =>
    c.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.lastName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.sellerName?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      <Header />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full animate-fade-in">
        
        {/* Admin Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
              <ShieldAlert className="w-7 h-7 text-indigo-500" /> Admin Control Center
            </h2>
            <p className="text-xs text-muted-foreground mt-1">
              Verify merchants, activate buyer accounts, configure categories tree structures
            </p>
          </div>
          <Link
            href="/admin/categories"
            className="inline-flex items-center gap-1.5 py-2.5 px-4 rounded-xl text-xs font-bold uppercase tracking-wider text-white bg-indigo-600 hover:bg-indigo-500 shadow-md active:scale-95 transition-all self-start sm:self-auto"
          >
            <Sliders className="w-4 h-4" /> Category Options
          </Link>
        </div>

        {/* Dashboard Panels selector */}
        <div className="flex p-1 bg-black/5 dark:bg-white/5 border border-border rounded-xl mb-6 max-w-lg">
          <button
            onClick={() => { setActiveTab("sellers"); setSearchQuery(""); }}
            className={`flex-1 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all ${
              activeTab === "sellers" ? "bg-white dark:bg-zinc-800 text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Sellers Approvals
          </button>
          <button
            onClick={() => { setActiveTab("customers"); setSearchQuery(""); }}
            className={`flex-1 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all ${
              activeTab === "customers" ? "bg-white dark:bg-zinc-800 text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Customer Accounts
          </button>
          <button
            onClick={() => { setActiveTab("products"); setSearchQuery(""); }}
            className={`flex-1 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all ${
              activeTab === "products" ? "bg-white dark:bg-zinc-800 text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Products approvals
          </button>
        </div>

        {/* Search tool */}
        <div className="relative flex items-center max-w-sm mb-6">
          <input
            type="text"
            placeholder={`Filter ${activeTab} by name/email...`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="block w-full pl-4 pr-12 py-2 bg-black/5 dark:bg-white/5 border border-border focus:ring-1 focus:ring-primary rounded-xl text-xs focus:outline-none transition-all placeholder:text-muted-foreground/50"
          />
          <Search className="w-4 h-4 absolute right-3 text-muted-foreground" />
        </div>

        {/* Main Grid table */}
        <div className="glass-panel border border-border rounded-2xl shadow-md overflow-hidden bg-card">
          {loading ? (
            <div className="p-16 text-center text-xs text-muted-foreground animate-pulse">Loading panel information...</div>
          ) : activeTab === "sellers" ? (
            /* Sellers Table */
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-border text-xs text-left">
                <thead className="bg-black/10 dark:bg-white/10 text-muted-foreground uppercase font-semibold text-[10px] tracking-wider">
                  <tr>
                    <th className="px-6 py-3.5">Company Name</th>
                    <th className="px-6 py-3.5">Representative</th>
                    <th className="px-6 py-3.5">Email</th>
                    <th className="px-6 py-3.5">GSTIN</th>
                    <th className="px-6 py-3.5 text-center">Status</th>
                    <th className="px-6 py-3.5 text-center">Toggle State</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border bg-card">
                  {filteredSellers.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center p-8 text-xs text-muted-foreground">No sellers found.</td>
                    </tr>
                  ) : (
                    filteredSellers.map((seller) => (
                      <tr key={seller.id} className="hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                        <td className="px-6 py-4 font-semibold text-foreground">{seller.companyName}</td>
                        <td className="px-6 py-4 text-foreground">{seller.firstName} {seller.lastName}</td>
                        <td className="px-6 py-4 text-muted-foreground">{seller.email}</td>
                        <td className="px-6 py-4 font-mono text-[11px] text-muted-foreground">{seller.gst}</td>
                        <td className="px-6 py-4 text-center">
                          <span className={`inline-block px-2.5 py-0.5 rounded-full font-semibold text-[10px] uppercase ${
                            seller.active ? "bg-emerald-500/10 text-emerald-500" : "bg-rose-500/10 text-rose-500"
                          }`}>
                            {seller.active ? "Active" : "Suspended"}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <button
                            onClick={() => toggleUserActivation(seller)}
                            disabled={actionLoading === seller.id}
                            className="p-1 rounded-lg text-muted-foreground hover:text-indigo-500 active:scale-95 transition-all"
                          >
                            {seller.active ? (
                              <ToggleRight className="w-6 h-6 text-indigo-500" />
                            ) : (
                              <ToggleLeft className="w-6 h-6" />
                            )}
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          ) : activeTab === "customers" ? (
            /* Customers Table */
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-border text-xs text-left">
                <thead className="bg-black/10 dark:bg-white/10 text-muted-foreground uppercase font-semibold text-[10px] tracking-wider">
                  <tr>
                    <th className="px-6 py-3.5">Buyer Name</th>
                    <th className="px-6 py-3.5">Email</th>
                    <th className="px-6 py-3.5">Contact</th>
                    <th className="px-6 py-3.5 text-center">Status</th>
                    <th className="px-6 py-3.5 text-center">Toggle State</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border bg-card">
                  {filteredCustomers.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="text-center p-8 text-xs text-muted-foreground">No customer accounts.</td>
                    </tr>
                  ) : (
                    filteredCustomers.map((c) => (
                      <tr key={c.id} className="hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                        <td className="px-6 py-4 font-semibold text-foreground">{c.firstName} {c.lastName}</td>
                        <td className="px-6 py-4 text-muted-foreground">{c.email}</td>
                        <td className="px-6 py-4 text-muted-foreground">{c.contact || "None"}</td>
                        <td className="px-6 py-4 text-center">
                          <span className={`inline-block px-2.5 py-0.5 rounded-full font-semibold text-[10px] uppercase ${
                            c.active ? "bg-emerald-500/10 text-emerald-500" : "bg-rose-500/10 text-rose-500"
                          }`}>
                            {c.active ? "Active" : "Inactive"}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <button
                            onClick={() => toggleUserActivation(c)}
                            disabled={actionLoading === c.id}
                            className="p-1 rounded-lg text-muted-foreground hover:text-indigo-500 active:scale-95 transition-all"
                          >
                            {c.active ? (
                              <ToggleRight className="w-6 h-6 text-indigo-500" />
                            ) : (
                              <ToggleLeft className="w-6 h-6" />
                            )}
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          ) : (
            /* Products approval Table */
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-border text-xs text-left">
                <thead className="bg-black/10 dark:bg-white/10 text-muted-foreground uppercase font-semibold text-[10px] tracking-wider">
                  <tr>
                    <th className="px-6 py-3.5">Product</th>
                    <th className="px-6 py-3.5">Brand</th>
                    <th className="px-6 py-3.5">Seller</th>
                    <th className="px-6 py-3.5 text-center">Status</th>
                    <th className="px-6 py-3.5 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border bg-card">
                  {filteredProducts.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="text-center p-8 text-xs text-muted-foreground">No products available.</td>
                    </tr>
                  ) : (
                    filteredProducts.map((p) => (
                      <tr key={p.id} className="hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                        <td className="px-6 py-4 font-semibold text-foreground">{p.name}</td>
                        <td className="px-6 py-4 text-muted-foreground">{p.brand}</td>
                        <td className="px-6 py-4 text-muted-foreground">{p.sellerName || "Merchant"}</td>
                        <td className="px-6 py-4 text-center">
                          <span className={`inline-block px-2.5 py-0.5 rounded-full font-semibold text-[10px] uppercase ${
                            p.active ? "bg-emerald-500/10 text-emerald-500" : "bg-amber-500/10 text-amber-500 animate-pulse"
                          }`}>
                            {p.active ? "Approved" : "Pending approval"}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <button
                            onClick={() => toggleProductActivation(p)}
                            disabled={actionLoading === p.id}
                            className="inline-flex items-center gap-1 font-bold text-xs bg-indigo-500/10 text-indigo-500 hover:bg-indigo-500/20 px-3 py-1.5 rounded-xl border border-indigo-500/20 transition-all"
                          >
                            {p.active ? "Deactivate" : "Approve & Activate"}
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </>
  );
}
