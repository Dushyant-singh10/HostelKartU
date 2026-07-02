"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { api, Category, MetadataField } from "@/lib/api";
import { useApp } from "@/lib/context";
import Header from "@/components/Header";
import { 
  Search, 
  Filter, 
  SlidersHorizontal, 
  ChevronRight, 
  Grid, 
  AlertCircle, 
  ShoppingCart, 
  Heart, 
  X, 
  Sliders,
  Check,
  Sparkles
} from "lucide-react";
import Link from "next/link";

interface FilterDetails {
  categoryId: string;
  categoryName: string;
  metadataFields: MetadataField[];
  brands: string[];
  minPrice: number;
  maxPrice: number;
}

function ProductsCatalogContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  
  const { 
    toggleWishlist, 
    wishlist, 
    toggleCompare, 
    compareList, 
    addToCart, 
    showToast 
  } = useApp();

  // Params from URL
  const urlCategoryId = searchParams.get("categoryId") || "";
  const urlQuery = searchParams.get("query") || "";

  // Component States
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>(urlCategoryId);
  const [filterDetails, setFilterDetails] = useState<FilterDetails | null>(null);
  
  // Active Filters state
  const [searchVal, setSearchVal] = useState(urlQuery);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 150000]);
  const [selectedSpecs, setSelectedSpecs] = useState<Record<string, string>>({});
  
  // Sort states
  const [sortBy, setSortBy] = useState("name");
  const [order, setOrder] = useState("asc");

  // Pagination
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  // Compare Modal Details State
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const [compareData, setCompareData] = useState<any[]>([]);
  const [loadingCompare, setLoadingCompare] = useState(false);

  // Sync inputs with URL changes
  useEffect(() => {
    setSelectedCategoryId(urlCategoryId);
    setSearchVal(urlQuery);
  }, [urlCategoryId, urlQuery]);

  // Load category sidebar list
  useEffect(() => {
    async function fetchCats() {
      try {
        const rootCats = await api.get("/customer/categories");
        setCategories(rootCats || []);
      } catch (e) {
        console.error("Error loading categories", e);
      }
    }
    fetchCats();
  }, []);

  // Load filter details when a category is selected
  useEffect(() => {
    async function fetchFilters() {
      if (!selectedCategoryId) {
        setFilterDetails(null);
        return;
      }
      try {
        const details = await api.get(`/customer/categories/filter-details?categoryId=${selectedCategoryId}`);
        setFilterDetails(details);
        setSelectedBrands([]);
        setPriceRange([details.minPrice || 0, details.maxPrice || 150000]);
        setSelectedSpecs({});
      } catch (e) {
        console.warn("Could not load filter details for category:", selectedCategoryId, e);
        setFilterDetails(null);
      }
    }
    fetchFilters();
  }, [selectedCategoryId]);

  // Load products catalog based on filters
  useEffect(() => {
    async function loadProducts() {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (selectedCategoryId) params.append("categoryId", selectedCategoryId);
        params.append("max", "12");
        params.append("offset", String(page * 12));
        params.append("sortBy", sortBy);
        params.append("order", order);
        if (searchVal) params.append("query", searchVal);

        const response = await api.get(`/customer/products?${params.toString()}`);
        let list = response?.data?.content || [];

        // Apply local filtering (brands, prices)
        if (list.length > 0) {
          list = list.filter((p: any) => {
            if (selectedBrands.length > 0 && !selectedBrands.includes(p.brand)) return false;
            const price = p.variations && p.variations.length > 0 ? p.variations[0].price : p.minPrice;
            if (price < priceRange[0] || price > priceRange[1]) return false;
            return true;
          });
        }

        setProducts(list);
        setTotalPages(response?.data?.totalPages || 1);
      } catch (err) {
        console.error("Failed to load products:", err);
      } finally {
        setLoading(false);
      }
    }
    loadProducts();
  }, [selectedCategoryId, searchVal, selectedBrands, priceRange, sortBy, order, page]);

  // Fetch full details for compared items when modal opens
  useEffect(() => {
    async function loadCompareDetails() {
      if (!isCompareOpen || compareList.length === 0) return;
      setLoadingCompare(true);
      try {
        const promises = compareList.map(id => api.get(`/customer/products/${id}`));
        const results = await Promise.all(promises);
        setCompareData(results);
      } catch (err) {
        console.error("Failed to load comparison data", err);
        showToast("Error loading comparison specs", "error");
      } finally {
        setLoadingCompare(false);
      }
    }
    loadCompareDetails();
  }, [isCompareOpen, compareList]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(0);
    const params = new URLSearchParams(searchParams);
    if (searchVal) {
      params.set("query", searchVal);
    } else {
      params.delete("query");
    }
    router.push(`/customer/products?${params.toString()}`);
  };

  const handleCategorySelect = (id: string) => {
    setPage(0);
    setSelectedCategoryId(id);
    const params = new URLSearchParams(searchParams);
    if (id) {
      params.set("categoryId", id);
    } else {
      params.delete("categoryId");
    }
    router.push(`/customer/products?${params.toString()}`);
  };

  const toggleBrand = (brand: string) => {
    setSelectedBrands((prev) =>
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand]
    );
  };

  return (
    <div className="relative">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Sidebar Filters */}
        <div className="lg:col-span-1 flex flex-col gap-6 text-left">
          {/* Categories navigation */}
          <div className="glass-panel border border-border rounded-2xl p-5 shadow-sm">
            <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-500 mb-4 flex items-center gap-1.5 border-b border-border pb-2">
              <Filter className="w-4 h-4" /> Categories
            </h3>
            <div className="flex flex-col gap-1">
              <button
                onClick={() => handleCategorySelect("")}
                className={`flex items-center justify-between text-left text-xs font-semibold py-2 px-3 rounded-xl transition-all cursor-pointer ${
                  !selectedCategoryId
                    ? "bg-indigo-500/10 text-indigo-500"
                    : "text-muted-foreground hover:text-foreground hover:bg-black/5 dark:hover:bg-white/5"
                }`}
              >
                All Products
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => handleCategorySelect(cat.id)}
                  className={`flex items-center justify-between text-left text-xs font-semibold py-2.5 px-3 rounded-xl transition-all cursor-pointer ${
                    selectedCategoryId === cat.id
                      ? "bg-indigo-500/10 text-indigo-500"
                      : "text-muted-foreground hover:text-foreground hover:bg-black/5 dark:hover:bg-white/5"
                  }`}
                >
                  <span>{cat.name}</span>
                  <ChevronRight className="w-3.5 h-3.5 opacity-50" />
                </button>
              ))}
            </div>
          </div>

          {/* Dynamic Filters details */}
          {filterDetails && (
            <div className="glass-panel border border-border rounded-2xl p-5 shadow-sm animate-fade-in space-y-6">
              <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-500 flex items-center gap-1.5 border-b border-border pb-2">
                <SlidersHorizontal className="w-4 h-4" /> Filter Options
              </h3>

              {/* Brand Checkboxes */}
              {filterDetails.brands.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold text-foreground mb-3">Brands</h4>
                  <div className="flex flex-col gap-2">
                    {filterDetails.brands.map((b) => (
                      <label key={b} className="flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedBrands.includes(b)}
                          onChange={() => toggleBrand(b)}
                          className="rounded border-border text-indigo-600 focus:ring-indigo-500 h-3.5 w-3.5 accent-indigo-500"
                        />
                        <span>{b}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {/* Price range */}
              <div>
                <div className="flex justify-between items-center text-xs font-bold mb-3">
                  <span className="text-foreground">Price limit</span>
                  <span className="text-indigo-500">₹{priceRange[1].toLocaleString("en-IN")}</span>
                </div>
                <input
                  type="range"
                  min={filterDetails.minPrice || 0}
                  max={filterDetails.maxPrice || 150000}
                  value={priceRange[1]}
                  onChange={(e) => setPriceRange([priceRange[0], Number(e.target.value)])}
                  className="w-full accent-indigo-500 cursor-pointer"
                />
                <div className="flex justify-between text-[9px] text-muted-foreground mt-1 font-semibold uppercase">
                  <span>Min: ₹{filterDetails.minPrice}</span>
                  <span>Max: ₹{filterDetails.maxPrice}</span>
                </div>
              </div>

              {/* Metadata Fields (Specs) */}
              {filterDetails.metadataFields.map((spec) => (
                <div key={spec.fieldId}>
                  <h4 className="text-xs font-bold text-foreground mb-3">{spec.fieldName}</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {spec.possibleValues.split(",").map((val) => {
                      const isSel = selectedSpecs[spec.fieldName] === val;
                      return (
                        <button
                          key={val}
                          type="button"
                          onClick={() =>
                            setSelectedSpecs((prev) => ({
                              ...prev,
                              [spec.fieldName]: isSel ? "" : val,
                            }))
                          }
                          className="text-[10px] font-semibold px-2.5 py-1 rounded-lg border transition-all cursor-pointer bg-card hover:border-indigo-500/20"
                        >
                          {val}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Main product feed */}
        <div className="lg:col-span-3 space-y-6 text-left">
          {/* Search and Sort controls */}
          <div className="glass-panel border border-border rounded-2xl p-4 flex flex-col sm:flex-row gap-4 items-center justify-between shadow-sm">
            <form onSubmit={handleSearchSubmit} className="relative flex-1 w-full max-w-md">
              <input
                type="text"
                placeholder="Search products in this feed..."
                value={searchVal}
                onChange={(e) => setSearchVal(e.target.value)}
                className="block w-full pl-4 pr-12 py-3.5 bg-black/5 dark:bg-white/5 border border-border focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl text-xs focus:outline-none transition-all placeholder:text-muted-foreground/50"
              />
              <button type="submit" className="absolute right-3 top-2.5 p-1 text-muted-foreground hover:text-foreground cursor-pointer">
                <Search className="w-4 h-4" />
              </button>
            </form>

            <div className="flex items-center gap-2.5 w-full sm:w-auto shrink-0">
              <label className="text-xs text-muted-foreground font-semibold uppercase tracking-wider whitespace-nowrap">Sort By:</label>
              <select
                value={`${sortBy}-${order}`}
                onChange={(e) => {
                  const [sort, ord] = e.target.value.split("-");
                  setSortBy(sort);
                  setOrder(ord);
                }}
                className="block w-full sm:w-auto px-3 py-2 bg-black/5 dark:bg-white/5 border border-border focus:ring-1 focus:ring-indigo-500 rounded-xl text-xs focus:outline-none transition-all cursor-pointer font-bold"
              >
                <option value="name-asc">Name (A - Z)</option>
                <option value="name-desc">Name (Z - A)</option>
                <option value="id-asc">Newest First</option>
                <option value="brand-asc">Brand Name</option>
              </select>
            </div>
          </div>

          {/* Product Grid */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div key={idx} className="h-[340px] bg-card border border-border animate-pulse rounded-2xl" />
              ))}
            </div>
          ) : products.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((prod) => {
                const hasDetails = prod.variations && prod.variations.length > 0;
                const primaryImg = hasDetails ? prod.variations[0].primaryImage : prod.image;
                const price = hasDetails ? prod.variations[0].price : prod.minPrice;
                const varId = hasDetails ? prod.variations[0].id : "";
                
                const isWishlisted = wishlist.includes(prod.id);
                const isCompared = compareList.includes(prod.id);

                return (
                  <div
                    key={prod.id}
                    className="glass-panel border border-border hover:border-indigo-500/30 rounded-2xl overflow-hidden group flex flex-col transform hover:-translate-y-1.5 transition-all duration-300 shadow-sm relative"
                  >
                    {/* Checkbox to add to compare list */}
                    <div className="absolute top-3 left-3 z-10 flex items-center gap-1.5 bg-black/40 backdrop-blur-md px-2 py-1 rounded-lg border border-white/10 text-white text-[9px] font-bold">
                      <input
                        type="checkbox"
                        checked={isCompared}
                        onChange={() => toggleCompare(prod.id)}
                        className="rounded text-indigo-600 focus:ring-indigo-500 h-3.5 w-3.5 accent-indigo-500 cursor-pointer"
                      />
                      <span>Compare</span>
                    </div>

                    {/* Heart button on card overlay */}
                    <button
                      onClick={() => toggleWishlist(prod.id)}
                      className={`absolute top-3 right-3 z-10 p-1.5 rounded-lg backdrop-blur-md border cursor-pointer transition-all shadow ${
                        isWishlisted 
                          ? "bg-rose-500/10 border-rose-500/20 text-rose-500" 
                          : "bg-black/40 border-white/10 text-white/80 hover:text-white"
                      }`}
                    >
                      <Heart className={`w-3.5 h-3.5 ${isWishlisted ? "fill-current" : ""}`} />
                    </button>

                    {/* Image visual wrapper */}
                    <div className="relative aspect-video w-full overflow-hidden bg-zinc-200/20 dark:bg-zinc-800/10 border-b border-border flex items-center justify-center p-4">
                      <img
                        src={primaryImg || prod.image}
                        alt={prod.name}
                        className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-500 pointer-events-none"
                      />
                    </div>

                    {/* Info Wrapper */}
                    <div className="p-4 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between text-[9px] uppercase font-extrabold tracking-wider text-muted-foreground">
                          <span>{prod.brand}</span>
                          <span className="text-indigo-500 dark:text-indigo-400 bg-indigo-500/10 px-1.5 py-0.5 rounded-full border border-indigo-500/10">Vetted</span>
                        </div>
                        <Link href={`/customer/products/${prod.id}`}>
                          <h3 className="font-extrabold text-sm text-foreground mt-2 line-clamp-1 group-hover:text-indigo-500 transition-colors">
                            {prod.name}
                          </h3>
                        </Link>
                        <p className="text-[11px] text-muted-foreground mt-1.5 line-clamp-2 leading-relaxed">
                          {prod.description}
                        </p>
                      </div>

                      <div className="flex items-center justify-between mt-4 pt-3 border-t border-border/40">
                        <div className="flex flex-col">
                          <span className="text-[8px] uppercase tracking-wider text-muted-foreground">Price</span>
                          <span className="text-xs font-black text-foreground">
                            ₹{price?.toLocaleString("en-IN")}
                          </span>
                        </div>
                        
                        <div className="flex gap-2">
                          <Link
                            href={`/customer/products/${prod.id}`}
                            className="px-2.5 py-1.5 bg-black/5 dark:bg-white/5 border border-border hover:border-foreground/50 rounded-xl font-bold text-[10px] transition-all flex items-center gap-1"
                          >
                            Inspect
                          </Link>
                          
                          <button
                            onClick={() => {
                              if (varId) {
                                addToCart(varId, 1);
                                showToast("Added to Cart Drawer!", "success");
                              } else {
                                router.push(`/customer/products/${prod.id}`);
                              }
                            }}
                            className="px-2.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-[10px] font-bold shadow-md hover:shadow-indigo-500/10 transition-all cursor-pointer flex items-center justify-center"
                          >
                            <ShoppingCart className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-16 glass-panel border border-border rounded-2xl shadow-sm">
              <AlertCircle className="w-10 h-10 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-bold text-sm text-foreground">No Products Found</h3>
              <p className="text-xs text-muted-foreground mt-1 max-w-xs mx-auto leading-relaxed">
                We couldn't find any active products matching your filters or search terms. Try clearing filters.
              </p>
            </div>
          )}

          {/* Pagination indicators */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-6">
              <button
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                disabled={page === 0}
                className="py-1.5 px-3 rounded-lg border border-border text-xs font-semibold hover:bg-black/5 dark:hover:bg-white/5 transition-all disabled:opacity-40"
              >
                Previous
              </button>
              <span className="text-xs text-muted-foreground">
                Page {page + 1} of {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                disabled={page === totalPages - 1}
                className="py-1.5 px-3 rounded-lg border border-border text-xs font-semibold hover:bg-black/5 dark:hover:bg-white/5 transition-all disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>

      {/* STICKY BOTTOM COMPARE TRAY */}
      {compareList.length > 0 && (
        <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-40 w-11/12 max-w-lg bg-card/90 backdrop-blur-xl border border-border p-4 rounded-2xl shadow-2xl flex items-center justify-between gap-4 animate-scale-in">
          <div className="flex items-center gap-2.5 text-left text-xs font-bold text-foreground">
            <Sliders className="w-4 h-4 text-indigo-500 animate-pulse" />
            <div>
              <span>Comparison Tray ({compareList.length} of 3)</span>
              <span className="block text-[9px] text-muted-foreground font-normal mt-0.5">Select up to 3 essentials to compare specs side-by-side.</span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setIsCompareOpen(true)}
              className="py-2 px-4 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-[10px] uppercase tracking-wider rounded-xl transition-all cursor-pointer shadow-md hover:shadow-indigo-500/15"
            >
              Compare Specs
            </button>
            <button
              onClick={() => {
                compareList.forEach(id => toggleCompare(id));
                showToast("Cleared comparison list", "info");
              }}
              className="p-2 hover:bg-black/5 dark:hover:bg-white/5 rounded-xl border border-border text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
              title="Clear comparison list"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* COMPARED PRODUCTS SIDE-BY-SIDE DIALOG MODAL */}
      {isCompareOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8 select-none">
          {/* Backdrop */}
          <div 
            onClick={() => setIsCompareOpen(false)}
            className="absolute inset-0 bg-black/75 backdrop-blur-xs transition-opacity"
          />

          {/* Modal Container */}
          <div className="relative bg-background border border-border w-full max-w-4xl max-h-[85vh] rounded-3xl overflow-hidden shadow-2xl flex flex-col p-6 sm:p-8 animate-scale-in">
            {/* Close Button */}
            <button
              onClick={() => setIsCompareOpen(false)}
              className="absolute top-4 right-4 p-2 hover:bg-black/5 dark:hover:bg-white/5 rounded-full text-muted-foreground hover:text-foreground cursor-pointer z-10 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Header */}
            <div className="text-left mb-6">
              <span className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest flex items-center gap-1">
                <Sliders className="w-3.5 h-3.5 text-indigo-500" /> Specs Matcher
              </span>
              <h3 className="text-xl font-black text-foreground mt-1">Side-by-Side Comparison</h3>
              <p className="text-[10px] text-muted-foreground mt-1">Review specifications and pricing details across checked items.</p>
            </div>

            {/* Comparison Grid */}
            <div className="flex-1 overflow-x-auto overflow-y-auto space-y-4">
              {loadingCompare ? (
                <div className="py-12 text-center text-xs text-muted-foreground animate-pulse">
                  Querying product specifications...
                </div>
              ) : compareData.length === 0 ? (
                <div className="py-12 text-center text-xs text-muted-foreground">
                  No items loaded. Close and select products.
                </div>
              ) : (
                <table className="min-w-full divide-y divide-border border border-border rounded-xl overflow-hidden">
                  <thead className="bg-black/5 dark:bg-white/5">
                    <tr>
                      <th className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-wider text-muted-foreground w-1/4 border-r border-border">Details</th>
                      {compareData.map((prod) => (
                        <th key={prod.id} className="px-4 py-3 text-left w-1/4 border-r border-border relative">
                          <button
                            onClick={() => toggleCompare(prod.id)}
                            className="absolute top-2 right-2 p-1 text-muted-foreground hover:text-rose-500 rounded hover:bg-black/5 cursor-pointer"
                            title="Remove from comparison"
                          >
                            <X className="w-3 h-3" />
                          </button>
                          
                          <div className="flex flex-col gap-2 mt-2">
                            <div className="w-16 h-16 bg-white dark:bg-zinc-800 rounded-lg overflow-hidden border border-border flex items-center justify-center p-2 mx-auto">
                              <img src={prod.variations?.[0]?.primaryImage || prod.image} className="max-h-full max-w-full object-contain" />
                            </div>
                            <span className="text-[9px] uppercase font-bold tracking-widest text-indigo-500 text-center">{prod.brand}</span>
                            <span className="text-[11px] font-extrabold text-foreground text-center line-clamp-2 leading-snug">{prod.name}</span>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border bg-card text-xs">
                    {/* Price Row */}
                    <tr>
                      <td className="px-4 py-3 font-bold text-muted-foreground bg-black/[0.02] dark:bg-white/[0.01] border-r border-border">Retail Price</td>
                      {compareData.map((prod) => {
                        const price = prod.variations?.[0]?.price || prod.minPrice;
                        return (
                          <td key={prod.id} className="px-4 py-3 font-extrabold text-foreground border-r border-border">
                            ₹{price.toLocaleString("en-IN")}
                          </td>
                        );
                      })}
                    </tr>
                    
                    {/* Returnable Row */}
                    <tr>
                      <td className="px-4 py-3 font-bold text-muted-foreground bg-black/[0.02] dark:bg-white/[0.01] border-r border-border">Return Policy</td>
                      {compareData.map((prod) => (
                        <td key={prod.id} className="px-4 py-3 border-r border-border">
                          {prod.isReturnable ? (
                            <span className="text-emerald-500 font-semibold flex items-center gap-0.5">
                              <Check className="w-3.5 h-3.5" /> Returnable
                            </span>
                          ) : (
                            <span className="text-muted-foreground">Non-Returnable</span>
                          )}
                        </td>
                      ))}
                    </tr>

                    {/* Description Row */}
                    <tr>
                      <td className="px-4 py-3 font-bold text-muted-foreground bg-black/[0.02] dark:bg-white/[0.01] border-r border-border">Brief Details</td>
                      {compareData.map((prod) => (
                        <td key={prod.id} className="px-4 py-3 text-[10px] text-muted-foreground leading-relaxed border-r border-border">
                          {prod.description}
                        </td>
                      ))}
                    </tr>

                    {/* Technical Specifications metadata summary */}
                    <tr>
                      <td className="px-4 py-3 font-bold text-muted-foreground bg-black/[0.02] dark:bg-white/[0.01] border-r border-border">Key Specs</td>
                      {compareData.map((prod) => {
                        const specs = prod.variations?.[0]?.metadata || {};
                        return (
                          <td key={prod.id} className="px-4 py-3 text-[10px] border-r border-border space-y-1.5">
                            {Object.keys(specs).length === 0 ? (
                              <span className="text-muted-foreground italic">Standard specs</span>
                            ) : (
                              Object.entries(specs).map(([k, val]) => (
                                <div key={k} className="flex justify-between items-center gap-2 border-b border-border/40 pb-0.5">
                                  <span className="font-bold text-muted-foreground">{k}:</span>
                                  <span className="font-semibold text-foreground">{val as string}</span>
                                </div>
                              ))
                            )}
                          </td>
                        );
                      })}
                    </tr>

                    {/* Checkout CTAs */}
                    <tr>
                      <td className="px-4 py-3 font-bold text-muted-foreground bg-black/[0.02] dark:bg-white/[0.01] border-r border-border">Actions</td>
                      {compareData.map((prod) => {
                        const varId = prod.variations?.[0]?.id;
                        return (
                          <td key={prod.id} className="px-4 py-3 border-r border-border text-center">
                            <button
                              onClick={() => {
                                if (varId) {
                                  addToCart(varId, 1);
                                  showToast("Added to Cart Drawer!", "success");
                                } else {
                                  router.push(`/customer/products/${prod.id}`);
                                }
                              }}
                              className="py-1.5 px-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-[10px] font-bold shadow transition-all cursor-pointer w-full inline-flex items-center justify-center gap-1"
                            >
                              <ShoppingCart className="w-3 h-3" /> Add to Cart
                            </button>
                            <Link
                              href={`/customer/products/${prod.id}`}
                              onClick={() => setIsCompareOpen(false)}
                              className="block text-[9px] font-bold text-indigo-500 hover:underline mt-2"
                            >
                              Inspect Details
                            </Link>
                          </td>
                        );
                      })}
                    </tr>
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CustomerProductsPage() {
  return (
    <>
      <Header />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full animate-fade-in">
        <div className="mb-8 text-left">
          <h2 className="text-2xl font-bold tracking-tight text-foreground">Student E-Commerce Marketplace</h2>
          <p className="text-xs text-muted-foreground mt-1">Browse study gear, bedding, electronics, utilities, and room decorators.</p>
        </div>

        <Suspense fallback={<div className="text-center py-8">Loading Catalog...</div>}>
          <ProductsCatalogContent />
        </Suspense>
      </div>
    </>
  );
}
