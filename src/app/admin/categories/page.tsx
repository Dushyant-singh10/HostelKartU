"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/lib/context";
import { api, Category, MetadataField } from "@/lib/api";
import Header from "@/components/Header";
import { ArrowLeft, Plus, Edit2, Tag, Save, Network, ListChecks, CheckSquare, XCircle } from "lucide-react";

export default function AdminCategoriesPage() {
  const { user, showToast, authLoading } = useApp();
  const router = useRouter();

  const [categories, setCategories] = useState<Category[]>([]);
  const [metadataFields, setMetadataFields] = useState<MetadataField[]>([]);
  const [loading, setLoading] = useState(true);

  // Category Form Inputs
  const [catName, setCatName] = useState("");
  const [parentCatId, setParentCatId] = useState("");
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [editingCatName, setEditingCatName] = useState("");

  // Metadata Key Form Inputs
  const [metaName, setMetaName] = useState("");

  // Mapping Form Inputs
  const [mappingCatId, setMappingCatId] = useState("");
  const [mappingFieldId, setMappingFieldId] = useState("");
  const [mappingValues, setMappingValues] = useState(""); // Comma separated

  useEffect(() => {
    if (authLoading) return;
    if (!user || user.role !== "ADMIN") {
      router.push("/");
      return;
    }
    loadData();
  }, [user, authLoading]);

  const loadData = async () => {
    setLoading(true);
    try {
      const cats = await api.get("/admin/categories");
      setCategories(cats || []);

      const fields = await api.get("/admin/metadata-fields");
      setMetadataFields(fields || []);
    } catch (e) {
      console.error(e);
      showToast("Error retrieving categories/metadata definitions", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName) return;

    try {
      await api.post("/admin/categories", {
        name: catName,
        parentCategory: parentCatId || null,
      });
      showToast("Category created successfully", "success");
      setCatName("");
      setParentCatId("");
      loadData();
    } catch (err: any) {
      showToast(err.message || "Failed to create category", "error");
    }
  };

  const handleRenameCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCatId || !editingCatName) return;

    try {
      await api.put("/admin/categories", {
        id: editingCatId,
        name: editingCatName,
      });
      showToast("Category renamed successfully", "success");
      setEditingCatId(null);
      setEditingCatName("");
      loadData();
    } catch (err: any) {
      showToast(err.message || "Failed to rename category", "error");
    }
  };

  const handleCreateMetadataKey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!metaName) return;

    try {
      await api.post("/admin/metadata-fields", {
        name: metaName,
      });
      showToast("Metadata key created successfully", "success");
      setMetaName("");
      loadData();
    } catch (err: any) {
      showToast(err.message || "Failed to add metadata field key", "error");
    }
  };

  const handleMapMetadataToCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mappingCatId || !mappingFieldId || !mappingValues) {
      showToast("Please fill in all mapping fields", "error");
      return;
    }

    try {
      const valuesArray = mappingValues.split(",").map((v) => v.trim()).filter(Boolean);
      await api.post("/admin/categories/metadata-fields", {
        categoryId: mappingCatId,
        fields: [
          {
            fieldId: mappingFieldId,
            values: valuesArray,
          },
        ],
      });
      showToast("Specifications mapped to leaf category!", "success");
      setMappingCatId("");
      setMappingFieldId("");
      setMappingValues("");
      loadData();
    } catch (err: any) {
      showToast(err.message || "Failed to map parameters to category", "error");
    }
  };

  // Build root categories
  const rootCategories = categories.filter((c) => !c.parentCategoryId);
  const getSubcategories = (id: string) => categories.filter((c) => c.parentCategoryId === id);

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

  if (!user || user.role !== "ADMIN") {
    return null;
  }

  return (
    <>
      <Header />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full animate-fade-in">
        
        {/* Navigation */}
        <button
          onClick={() => router.push("/admin/dashboard")}
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </button>

        <h2 className="text-2xl font-bold tracking-tight text-foreground mb-8">Category & Parameters Configuration</h2>

        {loading ? (
          <div className="text-center py-16 text-xs text-muted-foreground animate-pulse">Loading configurations...</div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            
            {/* Category Tree console */}
            <div className="lg:col-span-1 glass-panel border border-border rounded-2xl p-6 shadow-sm flex flex-col gap-6">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-500 flex items-center gap-1.5 border-b border-border pb-1.5 mb-4">
                  <Network className="w-4 h-4" /> Categories Hierarchy
                </h3>
                
                {/* Category tree structure */}
                <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1">
                  {rootCategories.map((root) => {
                    const children = getSubcategories(root.id);
                    return (
                      <div key={root.id} className="space-y-1 text-xs">
                        <div className="flex items-center justify-between font-bold text-foreground bg-black/5 dark:bg-white/5 p-2 rounded-lg">
                          <span>{root.name}</span>
                          <button
                            onClick={() => { setEditingCatId(root.id); setEditingCatName(root.name); }}
                            className="p-1 hover:text-indigo-500 transition-colors"
                          >
                            <Edit2 className="w-3 h-3" />
                          </button>
                        </div>
                        {children.length > 0 && (
                          <div className="pl-4 border-l border-border/80 ml-2 space-y-1">
                            {children.map((child) => (
                              <div key={child.id} className="flex items-center justify-between p-1.5 text-muted-foreground hover:text-foreground">
                                <span>• {child.name}</span>
                                <button
                                  onClick={() => { setEditingCatId(child.id); setEditingCatName(child.name); }}
                                  className="p-1 hover:text-indigo-500 transition-colors"
                                >
                                  <Edit2 className="w-3 h-3" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Inline Editor */}
              {editingCatId && (
                <form onSubmit={handleRenameCategory} className="border-t border-border pt-4 animate-scale-in">
                  <h4 className="text-[10px] font-bold uppercase tracking-wider text-indigo-500 mb-2">Rename Category</h4>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      required
                      value={editingCatName}
                      onChange={(e) => setEditingCatName(e.target.value)}
                      className="flex-1 px-3 py-1.5 bg-black/5 dark:bg-white/5 border border-border focus:ring-1 focus:ring-primary rounded-lg text-xs focus:outline-none"
                    />
                    <button type="submit" className="p-1.5 bg-indigo-500 text-white rounded-lg">
                      <Save className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingCatId(null)}
                      className="p-1.5 bg-black/5 dark:bg-white/5 border border-border rounded-lg text-xs"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </form>
              )}

              {/* Create Category Form */}
              <form onSubmit={handleCreateCategory} className="border-t border-border pt-4 space-y-3">
                <h4 className="text-[10px] font-bold uppercase tracking-wider text-indigo-500">Create Category</h4>
                <div>
                  <input
                    type="text"
                    required
                    placeholder="Category Name"
                    value={catName}
                    onChange={(e) => setCatName(e.target.value)}
                    className="block w-full px-3 py-1.5 bg-black/5 dark:bg-white/5 border border-border focus:ring-1 focus:ring-primary rounded-xl text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <select
                    value={parentCatId}
                    onChange={(e) => setParentCatId(e.target.value)}
                    className="block w-full px-3 py-1.5 bg-black/5 dark:bg-white/5 border border-border focus:ring-1 focus:ring-primary rounded-xl text-xs focus:outline-none"
                  >
                    <option value="">-- No Parent (Root Category) --</option>
                    {categories.filter(c => !c.parentCategoryId).map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="submit"
                  className="w-full flex justify-center py-2 px-4 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 transition-all shadow-sm"
                >
                  Create Category
                </button>
              </form>
            </div>

            {/* Metadata keys definitions */}
            <div className="lg:col-span-1 glass-panel border border-border rounded-2xl p-6 shadow-sm flex flex-col gap-6">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-500 flex items-center gap-1.5 border-b border-border pb-1.5 mb-4">
                  <Tag className="w-4 h-4" /> Metadata Keys
                </h3>
                <div className="flex flex-wrap gap-1.5 max-h-[200px] overflow-y-auto pr-1">
                  {metadataFields.map((f) => (
                    <span
                      key={f.fieldId}
                      className="inline-block text-[10px] font-semibold text-muted-foreground bg-black/5 dark:bg-white/5 border border-border px-2 py-1 rounded-lg"
                    >
                      {f.fieldName}
                    </span>
                  ))}
                </div>
              </div>

              {/* Add Key Form */}
              <form onSubmit={handleCreateMetadataKey} className="border-t border-border pt-4 space-y-3">
                <h4 className="text-[10px] font-bold uppercase tracking-wider text-indigo-500">Add Specification Key</h4>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    placeholder="e.g., Color, RAM, Size"
                    value={metaName}
                    onChange={(e) => setMetaName(e.target.value)}
                    className="flex-1 px-3 py-1.5 bg-black/5 dark:bg-white/5 border border-border focus:ring-1 focus:ring-primary rounded-xl text-xs focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="py-1.5 px-4 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 transition-all shadow-sm"
                  >
                    Add
                  </button>
                </div>
              </form>
            </div>

            {/* Assign Spec keys and values to Category */}
            <div className="lg:col-span-1 glass-panel border border-border rounded-2xl p-6 shadow-sm flex flex-col gap-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-500 flex items-center gap-1.5 border-b border-border pb-1.5 mb-2">
                <ListChecks className="w-4 h-4" /> Map Specs to Categories
              </h3>
              
              <form onSubmit={handleMapMetadataToCategory} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-semibold text-muted-foreground uppercase mb-1">Select Leaf Category *</label>
                  <select
                    required
                    value={mappingCatId}
                    onChange={(e) => setMappingCatId(e.target.value)}
                    className="block w-full px-3 py-2 bg-black/5 dark:bg-white/5 border border-border focus:ring-1 focus:ring-primary rounded-xl text-xs focus:outline-none"
                  >
                    <option value="">-- Choose Category --</option>
                    {categories.filter(c => {
                      // Only leaf categories (no children)
                      return !categories.some(child => child.parentCategoryId === c.id);
                    }).map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-muted-foreground uppercase mb-1">Select Spec Key *</label>
                  <select
                    required
                    value={mappingFieldId}
                    onChange={(e) => setMappingFieldId(e.target.value)}
                    className="block w-full px-3 py-2 bg-black/5 dark:bg-white/5 border border-border focus:ring-1 focus:ring-primary rounded-xl text-xs focus:outline-none"
                  >
                    <option value="">-- Choose Key --</option>
                    {metadataFields.map((f) => (
                      <option key={f.fieldId} value={f.fieldId}>
                        {f.fieldName}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-muted-foreground uppercase mb-1">Allowed Options *</label>
                  <textarea
                    required
                    rows={3}
                    placeholder="e.g. Red, Black, White (comma separated)"
                    value={mappingValues}
                    onChange={(e) => setMappingValues(e.target.value)}
                    className="block w-full px-3 py-2 bg-black/5 dark:bg-white/5 border border-border focus:ring-1 focus:ring-primary rounded-xl text-xs focus:outline-none"
                  />
                  <span className="text-[9px] text-muted-foreground mt-1 block">
                    Separate possible options with commas.
                  </span>
                </div>

                <button
                  type="submit"
                  className="w-full flex justify-center py-2.5 px-4 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 transition-all shadow-md active:scale-95"
                >
                  Map Specification Details
                </button>
              </form>
            </div>

          </div>
        )}

      </div>
    </>
  );
}
