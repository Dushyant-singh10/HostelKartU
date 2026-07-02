"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useApp } from "@/lib/context";
import { api, Category } from "@/lib/api";
import Header from "@/components/Header";
import { ArrowLeft, Save, PlusCircle, Sparkles } from "lucide-react";

type ProductPayload = {
  name: string;
  brand: string;
  categoryId: string;
  description: string;
  isCancellable: boolean;
  isReturnable: boolean;
};

function SellerProductsFormContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { showToast } = useApp();

  const editId = searchParams.get("editId") || "";
  const categoryIdParam = searchParams.get("categoryId") || "";

  // Categories list
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [formLoading, setFormLoading] = useState(false);

  // Form Fields
  const [name, setName] = useState("");
  const [brand, setBrand] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [description, setDescription] = useState("");
  const [isCancellable, setIsCancellable] = useState(false);
  const [isReturnable, setIsReturnable] = useState(false);

  const resetForm = () => {
    setName("");
    setBrand("");
    setCategoryId(categoryIdParam || "");
    setDescription("");
    setIsCancellable(false);
    setIsReturnable(false);
  };

  const loadCategories = async () => {
    try {
      // GET /seller/categories (leaf categories)
      const data = await api.get("/seller/categories");
      setCategories(data || []);
      if (!editId && categoryIdParam) {
        setCategoryId(categoryIdParam);
      }
    } catch {
      console.error("Failed to load leaf categories");
    }
  };

  const loadEditProduct = async (id: string) => {
    setFormLoading(true);
    try {
      // In customer details endpoint we get the same structure
      const data = await api.get(`/customer/products/${id}`);
      setName(data.name || "");
      setBrand(data.brand || "");
      setCategoryId(data.categoryId || "");
      setDescription(data.description || "");
      setIsCancellable(data.isCancellable || false);
      setIsReturnable(data.isReturnable || false);
    } catch {
      showToast("Failed to load product details for editing", "error");
    } finally {
      setFormLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  useEffect(() => {
    if (editId) {
      loadEditProduct(editId);
    } else {
      resetForm();
    }
  }, [editId, categoryIdParam]);

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !brand || !categoryId || !description) {
      showToast("Please fill in all required fields", "error");
      return;
    }

    setLoading(true);
    const payload: ProductPayload = {
      name,
      brand,
      categoryId,
      description,
      isCancellable,
      isReturnable,
    };

    try {
      if (editId) {
        // PUT /seller/products/{editId}
        await api.put(`/seller/products/${editId}`, payload);
        showToast("Product updated successfully!", "success");
      } else {
        // POST /seller/products
        await api.post("/seller/products", payload);
        showToast("Product created successfully! Pending admin approval.", "success");
      }
      router.push("/seller/dashboard");
    } catch (err: any) {
      showToast(err.message || "Failed to save product", "error");
    } finally {
      setLoading(false);
    }
  };

  if (formLoading) {
    return <div className="text-center py-10 animate-pulse text-xs text-muted-foreground">Loading form info...</div>;
  }

  return (
    <div className="glass-panel border border-border rounded-2xl p-8 max-w-2xl mx-auto shadow-md">
      <h3 className="text-lg font-bold border-b border-border pb-3 mb-6 flex items-center gap-1.5 text-indigo-500">
        <PlusCircle className="w-5 h-5" /> {editId ? "Edit Product Details" : "Create New Product Post"}
      </h3>

      {!editId && (
        <div className="p-3 mb-6 text-xs text-amber-600 bg-amber-50 dark:bg-amber-950/20 dark:text-amber-400 rounded-xl border border-amber-200 dark:border-amber-900/30 flex items-start gap-2">
          <Sparkles className="w-4 h-4 mt-0.5 flex-shrink-0" />
          <span>
            Note: Newly created products will be <strong>Inactive</strong> by default. An Admin operator must approve and activate them before they appear in the catalog.
          </span>
        </div>
      )}

      <form onSubmit={handleSaveProduct} className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">Product Title / Name *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="block w-full px-3 py-2 bg-black/5 dark:bg-white/5 border border-border focus:ring-1 focus:ring-primary rounded-xl text-sm focus:outline-none transition-all"
              placeholder="e.g. Memory Foam Mattress"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">Brand Name *</label>
            <input
              type="text"
              required
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              className="block w-full px-3 py-2 bg-black/5 dark:bg-white/5 border border-border focus:ring-1 focus:ring-primary rounded-xl text-sm focus:outline-none transition-all"
              placeholder="e.g. Sleepwell"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">Catalog Category *</label>
          <select
            required
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="block w-full px-3 py-2 bg-black/5 dark:bg-white/5 border border-border focus:ring-1 focus:ring-primary rounded-xl text-sm focus:outline-none transition-all"
          >
            <option value="">-- Choose Category --</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">Product Description *</label>
          <textarea
            required
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="block w-full px-3 py-2 bg-black/5 dark:bg-white/5 border border-border focus:ring-1 focus:ring-primary rounded-xl text-sm focus:outline-none transition-all"
            placeholder="Outline highlights, specifications, measurements, features..."
          />
        </div>

        {/* Binary Switches */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-black/5 dark:bg-white/5 p-4 rounded-xl border border-border">
          <label className="flex items-center gap-3 cursor-pointer text-xs">
            <input
              type="checkbox"
              checked={isCancellable}
              onChange={(e) => setIsCancellable(e.target.checked)}
              className="rounded border-border focus:ring-primary h-4.5 w-4.5 accent-indigo-500"
            />
            <div>
              <span className="font-bold text-foreground block">Is Order Cancellable?</span>
              <span className="text-[10px] text-muted-foreground">Allows buyers to cancel orders before shipping</span>
            </div>
          </label>

          <label className="flex items-center gap-3 cursor-pointer text-xs">
            <input
              type="checkbox"
              checked={isReturnable}
              onChange={(e) => setIsReturnable(e.target.checked)}
              className="rounded border-border focus:ring-primary h-4.5 w-4.5 accent-indigo-500"
            />
            <div>
              <span className="font-bold text-foreground block">Is Product Returnable?</span>
              <span className="text-[10px] text-muted-foreground">Allows buyers to request a return / refund</span>
            </div>
          </label>
        </div>

        <div className="flex gap-2.5 pt-4">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-1.5 py-2.5 px-6 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 shadow-md transition-all active:scale-95 disabled:opacity-50"
          >
            <Save className="w-4 h-4" /> {loading ? "Saving product..." : editId ? "Save Product Details" : "Create Product Listing"}
          </button>
          <button
            type="button"
            onClick={() => router.push("/seller/dashboard")}
            className="inline-flex items-center gap-1.5 py-2.5 px-6 rounded-xl text-sm font-semibold text-muted-foreground bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 transition-all"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

export default function SellerProductsFormPage() {
  const router = useRouter();
  const { user, authLoading } = useApp();

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push("/auth/login");
    } else if (user.role !== "SELLER") {
      router.push("/");
    }
  }, [user, authLoading, router]);

  if (authLoading) {
    return (
      <>
        <Header />
        <div className="flex items-center justify-center min-h-screen">
          <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      </>
    );
  }

  if (!user || user.role !== "SELLER") {
    return null;
  }

  return (
    <>
      <Header />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full animate-fade-in">
        
        {/* Back Link */}
        <button
          onClick={() => router.push("/seller/dashboard")}
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Seller Hub
        </button>

        <Suspense fallback={<div className="text-center py-8">Loading Product Form...</div>}>
          <SellerProductsFormContent />
        </Suspense>
      </div>
    </>
  );
}
