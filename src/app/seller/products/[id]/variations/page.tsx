"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/lib/context";
import { api, ProductVariation } from "@/lib/api";
import Header from "@/components/Header";
import { ArrowLeft, Plus, Edit, Image as ImageIcon, Sliders, Trash, Check, X, Tag } from "lucide-react";

interface ProductInfo {
  id: string;
  name: string;
  brand: string;
}

export default function VariationsPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const productId = resolvedParams.id;
  
  const { showToast, user, authLoading } = useApp();
  const router = useRouter();

  const [product, setProduct] = useState<ProductInfo | null>(null);
  const [variations, setVariations] = useState<ProductVariation[]>([]);
  const [loading, setLoading] = useState(true);

  // Edit / Form states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingVariation, setEditingVariation] = useState<ProductVariation | null>(null);
  const [formLoading, setFormLoading] = useState(false);

  // Form inputs
  const [price, setPrice] = useState("");
  const [quantity, setQuantity] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [primaryFile, setPrimaryFile] = useState<File | null>(null);
  const [secondaryFiles, setSecondaryFiles] = useState<File[]>([]);
  
  // Custom Specs list (Metadata fields)
  const [specs, setSpecs] = useState<{ key: string; value: string }[]>([
    { key: "Color", value: "" }
  ]);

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
    loadProductDetails();
    loadVariations();
  }, [productId, user, authLoading]);

  const loadProductDetails = async () => {
    try {
      const data = await api.get(`/customer/products/${productId}`);
      setProduct({ id: data.id, name: data.name, brand: data.brand });
    } catch (e) {
      console.error(e);
    }
  };

  const loadVariations = async () => {
    setLoading(true);
    try {
      // GET /seller/products/variations?productId=...
      const data = await api.get(`/seller/products/variations?productId=${productId}`);
      setVariations(data || []);
    } catch (e) {
      console.error("Failed to load variations", e);
    } finally {
      setLoading(false);
    }
  };

  const openAddForm = () => {
    setEditingVariation(null);
    setPrice("");
    setQuantity("");
    setIsActive(true);
    setSpecs([{ key: "Color", value: "" }]);
    setPrimaryFile(null);
    setSecondaryFiles([]);
    setIsFormOpen(true);
  };

  const openEditForm = (v: ProductVariation) => {
    setEditingVariation(v);
    setPrice(String(v.price));
    setQuantity(String(v.quantityAvailable));
    setIsActive(v.isActive);
    
    // Map metadata object to key-value array
    const metaArray = Object.entries(v.metadata).map(([key, value]) => ({ key, value }));
    setSpecs(metaArray.length > 0 ? metaArray : [{ key: "Color", value: "" }]);
    
    setPrimaryFile(null);
    setSecondaryFiles([]);
    setIsFormOpen(true);
  };

  const handleAddSpecRow = () => {
    setSpecs((prev) => [...prev, { key: "", value: "" }]);
  };

  const handleRemoveSpecRow = (idx: number) => {
    setSpecs((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSpecChange = (idx: number, field: "key" | "value", val: string) => {
    const next = [...specs];
    next[idx][field] = val;
    setSpecs(next);
  };

  const handleSubmitVariation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!price || !quantity) {
      showToast("Please fill in price and quantity", "error");
      return;
    }

    // Prepare metadata specifications
    const metadata: Record<string, string> = {};
    specs.forEach((s) => {
      if (s.key && s.value) {
        metadata[s.key] = s.value;
      }
    });

    setFormLoading(true);
    try {
      if (editingVariation) {
        // Edit Variation PUT /seller/products/variations/{variationId}
        const payload = {
          price: Number(price),
          quantityAvailable: Number(quantity),
          metadata,
          isActive,
        };
        await api.uploadVariation(
          `/seller/products/variations/${editingVariation.id}`,
          payload,
          primaryFile || undefined,
          secondaryFiles.length > 0 ? secondaryFiles : undefined,
          true // isEdit = true
        );
        showToast("Variation updated successfully", "success");
      } else {
        // Add Variation POST /seller/products/variations
        const payload = {
          productId,
          price: Number(price),
          quantityAvailable: Number(quantity),
          metadata,
        };
        if (!primaryFile) {
          showToast("Primary Image is required for new variations", "error");
          setFormLoading(false);
          return;
        }
        await api.uploadVariation(
          "/seller/products/variations",
          payload,
          primaryFile,
          secondaryFiles.length > 0 ? secondaryFiles : undefined,
          false
        );
        showToast("Variation created successfully", "success");
      }
      setIsFormOpen(false);
      loadVariations();
    } catch (err: any) {
      showToast(err.message || "Failed to save variation", "error");
    } finally {
      setFormLoading(false);
    }
  };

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
        
        {/* Hub Navigation */}
        <button
          onClick={() => router.push("/seller/dashboard")}
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </button>

        {product && (
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider text-indigo-500">{product.brand}</span>
              <h2 className="text-2xl font-bold tracking-tight text-foreground mt-1">
                Variations for "{product.name}"
              </h2>
            </div>
            {!isFormOpen && (
              <button
                onClick={openAddForm}
                className="inline-flex items-center gap-1.5 py-2.5 px-4 rounded-xl text-xs font-bold uppercase tracking-wider text-white bg-indigo-600 hover:bg-indigo-500 shadow-md transition-all self-start sm:self-auto"
              >
                <Plus className="w-4 h-4" /> Add Variation
              </button>
            )}
          </div>
        )}

        {isFormOpen ? (
          // Add/Edit Variation Form console
          <div className="glass-panel border border-border rounded-2xl p-8 max-w-2xl mx-auto animate-scale-in">
            <h3 className="text-base font-bold border-b border-border pb-3 mb-6 flex items-center gap-2">
              <Sliders className="w-5 h-5 text-indigo-500" />
              {editingVariation ? "Edit Variation Details" : "Add New Variation"}
            </h3>

            <form onSubmit={handleSubmitVariation} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">Price (₹) *</label>
                  <input
                    type="number"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="block w-full px-3 py-2 bg-black/5 dark:bg-white/5 border border-border focus:ring-1 focus:ring-primary rounded-xl text-sm focus:outline-none transition-all"
                    placeholder="e.g. 899"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">Quantity Available *</label>
                  <input
                    type="number"
                    required
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="block w-full px-3 py-2 bg-black/5 dark:bg-white/5 border border-border focus:ring-1 focus:ring-primary rounded-xl text-sm focus:outline-none transition-all"
                    placeholder="e.g. 15"
                  />
                </div>
              </div>

              {/* Specification Table Inputs */}
              <div>
                <div className="flex justify-between items-center mb-3">
                  <label className="block text-xs font-semibold text-muted-foreground uppercase">Metadata Specs (Key-Value)</label>
                  <button
                    type="button"
                    onClick={handleAddSpecRow}
                    className="text-[10px] font-bold text-indigo-500 hover:underline uppercase"
                  >
                    + Add Row
                  </button>
                </div>
                <div className="space-y-2.5">
                  {specs.map((s, idx) => (
                    <div key={idx} className="flex gap-2 items-center">
                      <input
                        type="text"
                        required
                        value={s.key}
                        placeholder="Key (e.g. Color)"
                        onChange={(e) => handleSpecChange(idx, "key", e.target.value)}
                        className="flex-1 px-3 py-1.5 bg-black/5 dark:bg-white/5 border border-border focus:ring-1 focus:ring-primary rounded-lg text-xs focus:outline-none transition-all"
                      />
                      <input
                        type="text"
                        required
                        value={s.value}
                        placeholder="Value (e.g. Titanium)"
                        onChange={(e) => handleSpecChange(idx, "value", e.target.value)}
                        className="flex-1 px-3 py-1.5 bg-black/5 dark:bg-white/5 border border-border focus:ring-1 focus:ring-primary rounded-lg text-xs focus:outline-none transition-all"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveSpecRow(idx)}
                        disabled={specs.length === 1}
                        className="p-1.5 text-rose-500 hover:bg-rose-500/5 rounded-lg border border-transparent disabled:opacity-40"
                      >
                        <Trash className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Image Pickers */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-border">
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">
                    Primary image *
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    required={!editingVariation}
                    onChange={(e) => setPrimaryFile(e.target.files?.[0] || null)}
                    className="block w-full text-xs text-muted-foreground file:mr-4 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-indigo-500/15 file:text-indigo-500 file:cursor-pointer hover:file:bg-indigo-500/20"
                  />
                  {editingVariation && (
                    <p className="text-[9px] text-muted-foreground mt-1">Leave empty to keep existing image</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">
                    Secondary Images (Optional)
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(e) => {
                      const files = Array.from(e.target.files || []);
                      setSecondaryFiles(files);
                    }}
                    className="block w-full text-xs text-muted-foreground file:mr-4 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-indigo-500/15 file:text-indigo-500 file:cursor-pointer hover:file:bg-indigo-500/20"
                  />
                </div>
              </div>

              {editingVariation && (
                <label className="flex items-center gap-2 cursor-pointer text-xs pt-4 border-t border-border">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="rounded border-border focus:ring-primary h-4.5 w-4.5 accent-indigo-500"
                  />
                  <div>
                    <span className="font-bold text-foreground">Is Variation Active?</span>
                    <span className="text-[10px] text-muted-foreground block">Inactive variations are hidden from buyers</span>
                  </div>
                </label>
              )}

              <div className="flex gap-2.5 pt-4 border-t border-border">
                <button
                  type="submit"
                  disabled={formLoading}
                  className="inline-flex items-center gap-1 py-2 px-5 rounded-xl text-xs font-bold uppercase tracking-wider text-white bg-indigo-600 hover:bg-indigo-500 shadow-sm transition-all"
                >
                  <Check className="w-3.5 h-3.5" /> {formLoading ? "Saving..." : "Save Variation"}
                </button>
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="inline-flex items-center gap-1 py-2 px-5 rounded-xl text-xs font-bold uppercase tracking-wider text-muted-foreground bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 transition-all"
                >
                  <X className="w-3.5 h-3.5" /> Cancel
                </button>
              </div>
            </form>
          </div>
        ) : (
          // Variations Listing
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {loading ? (
              <div className="col-span-full py-12 text-center text-xs text-muted-foreground animate-pulse">Loading variations...</div>
            ) : variations.length === 0 ? (
              <div className="col-span-full py-16 text-center glass-panel border border-border border-dashed rounded-2xl">
                <ImageIcon className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
                <h4 className="font-bold text-sm text-foreground">No Variations Added</h4>
                <p className="text-xs text-muted-foreground mt-1 mb-4">Add a variation (spec details, pricing, images) to publish this product page.</p>
                <button
                  onClick={openAddForm}
                  className="inline-flex items-center gap-1 py-2 px-4 rounded-xl text-xs font-bold uppercase tracking-wider text-white bg-indigo-600 hover:bg-indigo-500 shadow-sm transition-all"
                >
                  Create First Variation
                </button>
              </div>
            ) : (
              variations.map((v) => (
                <div
                  key={v.id}
                  className="glass-panel border border-border rounded-2xl overflow-hidden flex flex-col sm:flex-row shadow-sm hover:border-indigo-500/20 transition-all duration-300 bg-card"
                >
                  <div className="w-full sm:w-1/3 aspect-square bg-zinc-200 dark:bg-zinc-800">
                    <img src={v.primaryImage} className="w-full h-full object-cover" />
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-extrabold text-foreground">₹{v.price.toLocaleString("en-IN")}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                          v.isActive
                            ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                            : "bg-zinc-500/10 text-zinc-500 border border-zinc-500/20"
                        }`}>
                          {v.isActive ? "Active" : "Disabled"}
                        </span>
                      </div>
                      
                      <div className="space-y-1">
                        <div className="text-[10px] text-muted-foreground flex items-center gap-1 font-semibold">
                          <Tag className="w-3 h-3 text-indigo-500" /> Specs:
                        </div>
                        {Object.entries(v.metadata).map(([key, val]) => (
                          <div key={key} className="text-xs flex gap-1 items-baseline">
                            <span className="font-semibold text-muted-foreground">{key}:</span>
                            <span className="text-foreground">{val}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-border/50 pt-4 mt-4">
                      <span className="text-xs text-muted-foreground">Qty: {v.quantityAvailable} units</span>
                      <button
                        onClick={() => openEditForm(v)}
                        className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-indigo-500 hover:text-indigo-600 bg-indigo-500/5 hover:bg-indigo-500/10 px-2 py-1 rounded border border-indigo-500/10 transition-colors"
                      >
                        <Edit className="w-3 h-3" /> Edit
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

      </div>
    </>
  );
}
