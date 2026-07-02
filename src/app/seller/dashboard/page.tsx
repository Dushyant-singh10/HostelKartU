"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useApp } from "@/lib/context";
import { api, Product } from "@/lib/api";
import Header from "@/components/Header";
import { Plus, Package, Layers, ShieldCheck, Clock, Sliders, Edit, Trash, ArrowRight, Activity, ClipboardList, Laptop, Smartphone, Headphones, Bed, BookOpen, Briefcase, Wrench, FolderPlus } from "lucide-react";

export default function SellerDashboard() {
  const { user, showToast, authLoading } = useApp();
  const router = useRouter();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"listings" | "categories">("listings");
  
  // Category management for seller
  const [categories, setCategories] = useState<any[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(false);

  // Metrics
  const [stats, setStats] = useState({
    totalProducts: 0,
    activeProducts: 0,
    pendingApprovals: 0,
  });

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push("/auth/login");
      return;
    }
    if (user.role !== "SELLER") {
      router.push("/");
      showToast("Access restricted to Sellers", "error");
      return;
    }

    loadProducts();
    loadCategories();
  }, [user, authLoading]);

  const loadCategories = async () => {
    // Check loading/auth safety
    if (authLoading || !user || user.role !== "SELLER") return;
    setCategoriesLoading(true);
    try {
      const cats = await api.get("/seller/categories");
      setCategories(cats || []);
    } catch (e) {
      console.error("Failed to load seller categories", e);
    } finally {
      setCategoriesLoading(false);
    }
  };

  const loadProducts = async () => {
    setLoading(true);
    try {
      // GET /seller/products
      const response = await api.get("/seller/products");
      const list = response?.data?.content || [];
      setProducts(list);

      // Aggregate statistics
      const total = list.length;
      const active = list.filter((p: any) => p.active).length;
      const pending = total - active;

      setStats({
        totalProducts: total,
        activeProducts: active,
        pendingApprovals: pending,
      });
    } catch (e) {
      console.error("Failed to load seller products", e);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm("Are you sure you want to delete this product? All variations will also be deleted.")) return;
    try {
      await api.delete(`/seller/products/${id}`);
      showToast("Product deleted successfully", "success");
      loadProducts();
    } catch (err: any) {
      showToast(err.message || "Failed to delete product", "error");
    }
  };

  if (authLoading || !user || user.role !== "SELLER") {
    return (
      <div className="flex items-center justify-center min-h-screen bg-zinc-50 dark:bg-[#030303]">
        <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <>
      <Header />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full animate-fade-in">
        
        {/* Hub Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-foreground">Seller Hub</h2>
            <p className="text-xs text-muted-foreground mt-1">
              Manage your HostelKart store products, variations, and track approvals
            </p>
          </div>
          <Link
            href="/seller/products"
            className="inline-flex items-center gap-1.5 py-2.5 px-4 rounded-xl text-xs font-bold uppercase tracking-wider text-white bg-indigo-600 hover:bg-indigo-500 shadow-md active:scale-95 transition-all self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" /> Add Product
          </Link>
        </div>

        {/* Dashboard Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10">
          <div className="glass-panel border border-border p-6 rounded-2xl flex items-center justify-between shadow-sm">
            <div>
              <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Total Products</span>
              <h3 className="text-2xl font-extrabold text-foreground mt-1">{stats.totalProducts}</h3>
            </div>
            <div className="p-3 bg-indigo-500/10 text-indigo-500 rounded-xl">
              <Package className="w-6 h-6" />
            </div>
          </div>

          <div className="glass-panel border border-border p-6 rounded-2xl flex items-center justify-between shadow-sm">
            <div>
              <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Active Catalog</span>
              <h3 className="text-2xl font-extrabold text-foreground mt-1">{stats.activeProducts}</h3>
            </div>
            <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-xl">
              <ShieldCheck className="w-6 h-6" />
            </div>
          </div>

          <div className="glass-panel border border-border p-6 rounded-2xl flex items-center justify-between shadow-sm">
            <div>
              <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Pending Admin Approval</span>
              <h3 className="text-2xl font-extrabold text-foreground mt-1">{stats.pendingApprovals}</h3>
            </div>
            <div className="p-3 bg-amber-500/10 text-amber-500 rounded-xl">
              <Clock className="w-6 h-6 animate-pulse" />
            </div>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex gap-6 border-b border-border mb-8">
          <button
            onClick={() => setActiveTab("listings")}
            className={`pb-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
              activeTab === "listings"
                ? "border-indigo-500 text-indigo-500"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            All Listings ({stats.totalProducts})
          </button>
          <button
            onClick={() => setActiveTab("categories")}
            className={`pb-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
              activeTab === "categories"
                ? "border-indigo-500 text-indigo-500"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Browse Categories ({categories.length})
          </button>
        </div>

        {activeTab === "listings" ? (
          /* Catalog Table */
          <div className="glass-panel border border-border rounded-2xl shadow-md overflow-hidden">
            <div className="p-6 border-b border-border flex items-center justify-between bg-black/5 dark:bg-white/5">
              <h3 className="text-sm font-bold flex items-center gap-1.5 uppercase tracking-wider text-muted-foreground">
                <ClipboardList className="w-4 h-4 text-indigo-500" /> Managed Products Catalog
              </h3>
            </div>

            {loading ? (
              <div className="p-12 text-center text-xs text-muted-foreground animate-pulse">Loading products data...</div>
            ) : products.length === 0 ? (
              <div className="p-16 text-center">
                <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h4 className="font-bold text-sm text-foreground">No Products Listed</h4>
                <p className="text-xs text-muted-foreground mt-1 mb-6">You haven't listed any products yet. Create your first product post now!</p>
                <Link
                  href="/seller/products"
                  className="inline-flex items-center gap-1.5 py-2 px-4 rounded-xl text-xs font-bold uppercase tracking-wider text-white bg-indigo-600 hover:bg-indigo-500 transition-all shadow-sm"
                >
                  Create Product Listing
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-border text-xs text-left">
                  <thead className="bg-black/10 dark:bg-white/10 text-muted-foreground uppercase font-semibold text-[10px] tracking-wider">
                    <tr>
                      <th className="px-6 py-3.5">Product Name</th>
                      <th className="px-6 py-3.5">Brand</th>
                      <th className="px-6 py-3.5">Category</th>
                      <th className="px-6 py-3.5 text-center">Status</th>
                      <th className="px-6 py-3.5 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border bg-card">
                    {products.map((prod) => (
                      <tr key={prod.id} className="hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                        <td className="px-6 py-4 font-semibold text-foreground">{prod.name}</td>
                        <td className="px-6 py-4 text-muted-foreground">{prod.brand}</td>
                        <td className="px-6 py-4 text-muted-foreground">{prod.categoryName || "General"}</td>
                        <td className="px-6 py-4 text-center">
                          <span className={`inline-block px-2.5 py-0.5 rounded-full font-semibold text-[10px] uppercase ${
                            prod.active
                              ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                              : "bg-amber-500/10 text-amber-500 border border-amber-500/20"
                          }`}>
                            {prod.active ? "Approved & Live" : "Pending Approval"}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-center gap-4">
                            <Link
                              href={`/seller/products/${prod.id}/variations`}
                              className="inline-flex items-center gap-1 font-bold text-indigo-500 hover:text-indigo-600 bg-indigo-500/5 hover:bg-indigo-500/10 px-2.5 py-1.5 rounded-lg border border-indigo-500/10 transition-colors"
                            >
                              <Sliders className="w-3.5 h-3.5" /> Variations
                            </Link>
                            <button
                              onClick={() => router.push(`/seller/products?editId=${prod.id}`)}
                              className="p-1.5 text-muted-foreground hover:text-indigo-500 transition-colors cursor-pointer"
                              title="Edit details"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(prod.id)}
                              className="p-1.5 text-muted-foreground hover:text-rose-500 transition-colors cursor-pointer"
                              title="Delete product"
                            >
                              <Trash className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ) : (
          /* Browse Categories Panel */
          <div>
            {categoriesLoading ? (
              <div className="text-center py-16 text-xs text-muted-foreground animate-pulse">Loading active categories...</div>
            ) : categories.length === 0 ? (
              <div className="text-center py-16 text-xs text-muted-foreground">No active categories found in the system.</div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {categories.map((cat) => {
                  const sellerProductsInCat = products.filter((p) => p.categoryId === cat.id);
                  
                  // Helper inside to determine icon
                  const getCategoryIcon = (name: string) => {
                    const lower = name.toLowerCase();
                    if (lower.includes("laptop")) return <Laptop className="w-5 h-5" />;
                    if (lower.includes("phone") || lower.includes("mobile") || lower.includes("smartphone")) return <Smartphone className="w-5 h-5" />;
                    if (lower.includes("audio") || lower.includes("headphone") || lower.includes("sound")) return <Headphones className="w-5 h-5" />;
                    if (lower.includes("bed") || lower.includes("linen") || lower.includes("sheet") || lower.includes("mattress")) return <Bed className="w-5 h-5" />;
                    if (lower.includes("study") || lower.includes("desk") || lower.includes("chair") || lower.includes("organizer") || lower.includes("notebook") || lower.includes("pen")) return <BookOpen className="w-5 h-5" />;
                    if (lower.includes("bag") || lower.includes("pack")) return <Briefcase className="w-5 h-5" />;
                    if (lower.includes("utility") || lower.includes("room") || lower.includes("kettle") || lower.includes("power") || lower.includes("bucket") || lower.includes("hanger") || lower.includes("laundry") || lower.includes("rack")) return <Wrench className="w-5 h-5" />;
                    return <Layers className="w-5 h-5" />;
                  };

                  return (
                    <div
                      key={cat.id}
                      className="glass-panel border border-border rounded-2xl p-6 shadow-sm flex flex-col justify-between hover:border-indigo-500/30 transition-all duration-300 transform hover:-translate-y-0.5"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-3 mb-4">
                          <div className="flex items-center gap-2.5">
                            <div className="p-2 bg-indigo-500/10 text-indigo-500 rounded-xl">
                              {getCategoryIcon(cat.name)}
                            </div>
                            <div>
                              <h4 className="font-bold text-sm text-foreground">{cat.name}</h4>
                              <span className="text-[9px] text-muted-foreground uppercase font-semibold tracking-wider">
                                ID: {cat.id}
                              </span>
                            </div>
                          </div>
                          <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-black/5 dark:bg-white/5 border border-border">
                            {sellerProductsInCat.length} products
                          </span>
                        </div>

                        <div className="border-t border-border/60 pt-3">
                          <span className="text-[10px] font-bold uppercase text-muted-foreground tracking-wider">Your Listings</span>
                          {sellerProductsInCat.length === 0 ? (
                            <p className="text-[11px] text-muted-foreground/70 italic py-3">No products listed in this category yet.</p>
                          ) : (
                            <ul className="text-[11px] text-muted-foreground space-y-1.5 my-3 pr-1 max-h-[100px] overflow-y-auto">
                              {sellerProductsInCat.map((p) => (
                                <li key={p.id} className="flex items-center justify-between border-b border-border/20 pb-1.5 last:border-0 last:pb-0">
                                  <span className="truncate max-w-[170px] font-medium text-foreground">{p.name}</span>
                                  <span className={`text-[9px] font-semibold px-1.5 py-0.2 rounded-full border ${
                                    p.active
                                      ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
                                      : "bg-amber-500/10 text-amber-500 border-amber-500/20"
                                  }`}>
                                    {p.active ? "Live" : "Pending"}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      </div>

                      <div className="pt-4 mt-4 border-t border-border/60">
                        <Link
                          href={`/seller/products?categoryId=${cat.id}`}
                          className="w-full flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl text-xs font-bold uppercase tracking-wider text-white bg-indigo-600 hover:bg-indigo-500 shadow-sm transition-all active:scale-[0.98]"
                        >
                          <FolderPlus className="w-3.5 h-3.5" /> Add Product Here
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

      </div>
    </>
  );
}
