"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useApp } from "@/lib/context";
import { api } from "@/lib/api";
import { Sun, Moon, ShoppingBag, LogOut, Sliders, ShieldAlert, Sparkles, Terminal, ShoppingCart, Search, Heart, Trash, Plus, Minus, X, ChevronRight } from "lucide-react";

export default function Header() {
  const { user, logout, theme, toggleTheme, isDemoMode, setDemoMode, cartCount, cartItems, wishlist, toggleWishlist, isCartOpen, setIsCartOpen, updateCartQuantity, removeFromCart, clearCart } = useApp();
  const pathname = usePathname();
  const router = useRouter();
  
  const [mounted, setMounted] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [hasScrolled, setHasScrolled] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [headerSearch, setHeaderSearch] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [matchingProducts, setMatchingProducts] = useState<any[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [wishlistProducts, setWishlistProducts] = useState<any[]>([]);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  useEffect(() => {
    setMounted(true);
    
    // Scroll height and progress listeners
    const handleScroll = () => {
      const totalScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (totalScroll > 0) {
        setScrollProgress((window.scrollY / totalScroll) * 100);
      }
      setHasScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Fetch search suggestions on demand (debounced)
  useEffect(() => {
    if (headerSearch.trim().length === 0) {
      setMatchingProducts([]);
      return;
    }

    const delayDebounce = setTimeout(async () => {
      setSearchLoading(true);
      try {
        const response = await api.get(`/customer/products?query=${encodeURIComponent(headerSearch)}&max=5`);
        setMatchingProducts(response?.data?.content || []);
      } catch (err) {
        console.error("Search suggestion fetch failed", err);
      } finally {
        setSearchLoading(false);
      }
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [headerSearch]);

  // Load wishlist details on demand
  useEffect(() => {
    async function loadWishlistDetails() {
      if (!isWishlistOpen || wishlist.length === 0) {
        setWishlistProducts([]);
        return;
      }
      setWishlistLoading(true);
      try {
        const promises = wishlist.map((id) => api.get(`/customer/products/${id}`));
        const results = await Promise.all(promises);
        setWishlistProducts(results.filter(Boolean));
      } catch (err) {
        console.error("Failed to load wishlist details", err);
      } finally {
        setWishlistLoading(false);
      }
    }
    loadWishlistDetails();
  }, [isWishlistOpen, wishlist]);



  const isLinkActive = (path: string) => pathname === path;

  return (
    <header className={`sticky top-0 z-40 w-full transition-all duration-300 ${
      hasScrolled
        ? "bg-background/80 border-b border-border/80 shadow-md py-1 backdrop-blur-xl"
        : "bg-transparent border-b border-transparent py-2"
    }`}>
      {/* Scroll Progress Indicator */}
      <div
        style={{ width: `${scrollProgress}%` }}
        className="absolute top-0 left-0 h-[3px] bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 z-50 transition-all duration-75"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between relative">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="p-2 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-500/20 transform group-hover:scale-105 transition-transform duration-200">
            <ShoppingBag className="w-5 h-5" />
          </div>
          <span className="font-sans font-bold text-xl tracking-tight bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 bg-clip-text text-transparent">
            HostelKart
          </span>
        </Link>

        {/* Center navigation based on role */}
        <nav className="hidden md:flex items-center gap-6">
          <Link
            href="/"
            className={`text-sm font-medium transition-colors ${
              isLinkActive("/") ? "text-indigo-500 font-semibold" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Home
          </Link>
          <Link
            href="/customer/products"
            className={`text-sm font-medium transition-colors ${
              isLinkActive("/customer/products") ? "text-indigo-500 font-semibold" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Shop
          </Link>

          {user?.role === "SELLER" && (
            <Link
              href="/seller/dashboard"
              className={`text-sm font-medium flex items-center gap-1.5 transition-colors ${
                pathname.startsWith("/seller") ? "text-indigo-500 font-semibold" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Sliders className="w-4 h-4" /> Seller Hub
            </Link>
          )}

          {user?.role === "ADMIN" && (
            <Link
              href="/admin/dashboard"
              className={`text-sm font-medium flex items-center gap-1.5 transition-colors ${
                pathname.startsWith("/admin") ? "text-indigo-500 font-semibold" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <ShieldAlert className="w-4 h-4" /> Admin Panel
            </Link>
          )}
        </nav>

        {/* Right controls */}
        <div className="flex items-center gap-4">
          
          {/* Animated Header Search Bar */}
          {mounted && user?.role === "CUSTOMER" && (
            <div className="relative hidden md:flex items-center">
              <div className={`relative flex items-center transition-all duration-300 ${searchFocused ? "w-64" : "w-44"}`}>
                <input
                  type="text"
                  placeholder="Quick search..."
                  value={headerSearch}
                  onChange={(e) => setHeaderSearch(e.target.value)}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setTimeout(() => setSearchFocused(false), 200)}
                  className="block w-full pl-3 pr-8 py-1.5 bg-black/5 dark:bg-white/5 border border-border focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl text-xs focus:outline-none transition-all placeholder:text-muted-foreground/50"
                />
                <Search className="w-3.5 h-3.5 absolute right-2.5 text-muted-foreground" />
              </div>
              
              {/* Live suggestions popover */}
              {searchFocused && headerSearch.trim().length > 0 && (
                <div className="absolute top-full mt-2 right-0 w-64 glass-panel border border-border rounded-xl shadow-xl overflow-hidden z-50 animate-scale-in">
                  <div className="p-2 border-b border-border text-[9px] font-bold uppercase text-muted-foreground bg-black/5 dark:bg-white/5">
                    Suggestions
                  </div>
                  <div className="p-1 max-h-48 overflow-y-auto">
                    {matchingProducts.length === 0 ? (
                      <div className="p-3 text-[10px] text-muted-foreground text-center">No matches found</div>
                    ) : (
                      matchingProducts.map(p => (
                        <button
                          key={p.id}
                          onMouseDown={(e) => {
                            e.preventDefault();
                            router.push(`/customer/products/${p.id}`);
                          }}
                          className="w-full text-left p-2 hover:bg-indigo-500 hover:text-white rounded-lg flex items-center gap-2 transition-colors cursor-pointer text-xs"
                        >
                          <img src={p.image} className="w-6 h-6 object-cover rounded" />
                          <div className="truncate">
                            <div className="font-semibold truncate">{p.name}</div>
                            <div className="text-[9px] opacity-75 truncate">{p.brand}</div>
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Demo/Backend Mode Toggle */}
          <div className="flex items-center gap-1.5 bg-black/5 dark:bg-white/5 border border-border rounded-full p-1 pl-2.5">
            <span className="flex items-center gap-1 text-[11px] font-medium tracking-wide uppercase">
              {!mounted || isDemoMode ? (
                <>
                  <Sparkles className="w-3 h-3 text-amber-500 animate-pulse" />
                  <span className="text-amber-500 dark:text-amber-400">Demo Mode</span>
                </>
              ) : (
                <>
                  <Terminal className="w-3 h-3 text-emerald-500 animate-pulse" />
                  <span className="text-emerald-500 dark:text-emerald-400">Live API</span>
                </>
              )}
            </span>
            <button
              onClick={() => setDemoMode(!isDemoMode)}
              className="text-[10px] bg-white dark:bg-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-700 px-2 py-0.5 rounded-full border border-border shadow-sm font-semibold transition-all cursor-pointer"
              title={isDemoMode ? "Connect to live Spring Boot API at :8080" : "Switch to local Mock DB"}
            >
              Toggle
            </button>
          </div>

          {/* Theme toggler */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            aria-label="Toggle theme"
          >
            {mounted && theme === "dark" ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
          </button>

          {/* Wishlist Icon with Dropdown */}
          {mounted && user?.role === "CUSTOMER" && (
            <div className="relative">
              <button
                onClick={() => setIsWishlistOpen(!isWishlistOpen)}
                className={`p-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer relative ${
                  isWishlistOpen ? "text-rose-500" : "text-muted-foreground hover:text-foreground"
                }`}
                aria-label="Wishlist"
              >
                <Heart className={`w-4 h-4 ${wishlist.length > 0 ? "fill-current text-rose-500 animate-heart-burst" : ""}`} />
                {wishlist.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-rose-500 text-white rounded-full text-[9px] w-4 h-4 flex items-center justify-center font-extrabold shadow animate-scale-in">
                    {wishlist.length}
                  </span>
                )}
              </button>

              {/* Wishlist Preview Dropdown */}
              {isWishlistOpen && (
                <div className="absolute top-full mt-2 right-0 w-80 glass-panel border border-border rounded-2xl shadow-xl overflow-hidden z-50 animate-scale-in">
                  <div className="p-4 border-b border-border flex items-center justify-between bg-black/5 dark:bg-white/5">
                    <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                      <Heart className="w-3.5 h-3.5 text-rose-500 fill-current" /> My Wishlist
                    </span>
                    <button
                      onClick={() => setIsWishlistOpen(false)}
                      className="p-1 hover:bg-black/5 dark:hover:bg-white/5 rounded-full text-muted-foreground hover:text-foreground cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="p-2 max-h-64 overflow-y-auto space-y-1">
                    {wishlistLoading ? (
                      <div className="p-6 text-center text-xs text-muted-foreground animate-pulse">Loading wishlist...</div>
                    ) : wishlistProducts.length === 0 ? (
                      <div className="p-6 text-center text-xs text-muted-foreground">Your wishlist is empty.</div>
                    ) : (
                      wishlistProducts.map(item => (
                        <div key={item.id} className="p-2 hover:bg-black/5 dark:hover:bg-white/5 rounded-xl flex items-center justify-between gap-3 transition-colors text-xs">
                          <div className="flex items-center gap-2 truncate">
                            <img src={item.image} className="w-8 h-8 object-cover rounded-lg" />
                            <div className="truncate">
                              <h4 className="font-semibold truncate">{item.name}</h4>
                              <p className="text-[10px] text-muted-foreground">{item.brand}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              onClick={() => {
                                router.push(`/customer/products/${item.id}`);
                                setIsWishlistOpen(false);
                              }}
                              className="p-1 text-indigo-500 hover:text-indigo-600 transition-colors cursor-pointer"
                              title="View Details"
                            >
                              <ChevronRight className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => toggleWishlist(item.id)}
                              className="p-1 text-muted-foreground hover:text-rose-500 transition-colors cursor-pointer"
                              title="Remove"
                            >
                              <Trash className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Shopping Cart Drawer Trigger */}
          {mounted && user?.role === "CUSTOMER" && (
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative p-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              aria-label="Shopping Cart"
            >
              <ShoppingCart className="w-4 h-4" />
              {cartCount > 0 && (
                <span id="header-cart-count" className="absolute -top-1 -right-1 bg-gradient-to-tr from-indigo-600 to-purple-600 text-white rounded-full text-[9px] w-4 h-4 flex items-center justify-center font-extrabold shadow animate-scale-in">
                  {cartCount}
                </span>
              )}
            </button>
          )}

          {/* User Session */}
          {mounted && user ? (
            <div className="flex items-center gap-3">
              <Link
                href={user.role === "SELLER" ? "/seller/profile" : "/customer/profile"}
                className="flex items-center gap-2 group"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 text-white flex items-center justify-center font-bold text-xs uppercase shadow-sm transform group-hover:scale-105 transition-transform duration-200">
                  {user.firstName[0]}
                  {user.lastName[0]}
                </div>
                <div className="hidden lg:flex flex-col text-left">
                  <span className="text-xs font-semibold leading-none">{user.firstName} {user.lastName}</span>
                  <span className="text-[9px] text-muted-foreground mt-0.5 uppercase tracking-wide">{user.role}</span>
                </div>
              </Link>
              <button
                onClick={logout}
                className="p-2 text-rose-500 hover:text-rose-600 hover:bg-rose-500/5 dark:hover:bg-rose-500/10 rounded-lg transition-colors cursor-pointer"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/auth/login"
                className="text-xs font-semibold text-muted-foreground hover:text-foreground px-3 py-1.5 transition-colors"
              >
                Login
              </Link>
              <Link
                href="/auth/register"
                className="text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-500 px-3 py-1.5 rounded-lg shadow-sm transition-all"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Slide-In Cart Drawer */}
      {mounted && isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end animate-fade-in select-none">
          {/* Backdrop */}
          <div
            onClick={() => setIsCartOpen(false)}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
          />

          {/* Drawer Panel */}
          <div className="relative w-full max-w-md h-full bg-card border-l border-border shadow-2xl flex flex-col justify-between animate-scale-in bg-background/95 backdrop-blur-xl">
            {/* Header */}
            <div className="p-4 border-b border-border flex items-center justify-between bg-black/5 dark:bg-white/5">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <ShoppingCart className="w-4 h-4 text-indigo-500" /> Hostel Cart ({cartItems.length} Items)
              </span>
              <button
                onClick={() => setIsCartOpen(false)}
                className="p-2 hover:bg-black/10 dark:hover:bg-white/10 rounded-full text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Cart items list */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {cartItems.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center">
                  <ShoppingCart className="w-12 h-12 text-muted-foreground opacity-50 mb-3" />
                  <h4 className="font-bold text-sm text-foreground">Your cart is empty</h4>
                  <p className="text-xs text-muted-foreground max-w-xs mt-1">Pack your hostel room with study lamps, mattresses, study gear and more!</p>
                </div>
              ) : (
                cartItems.map((item) => (
                  <div key={item.id} className="glass-panel border border-border p-3 rounded-2xl flex gap-3 shadow-sm hover:border-indigo-500/20 transition-all">
                    <img src={item.primaryImage} className="w-16 h-16 rounded-xl object-cover border border-border shrink-0 animate-scale-in" />
                    <div className="flex-1 flex flex-col justify-between text-xs">
                      <div>
                        <h4 className="font-bold text-foreground line-clamp-1">{item.productName}</h4>
                        <p className="text-[10px] text-muted-foreground mt-0.5">{item.brand}</p>
                      </div>
                      <div className="flex items-center justify-between mt-2 pt-2 border-t border-border/40">
                        {/* Quantity controls */}
                        <div className="flex items-center gap-2 border border-border rounded-lg p-0.5 bg-black/5 dark:bg-white/5">
                          <button
                            onClick={() => item.quantity > 1 && updateCartQuantity(item.id, item.quantity - 1)}
                            className="p-1 text-muted-foreground hover:text-foreground hover:bg-black/5 dark:hover:bg-white/5 rounded transition-colors cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-[10px] font-bold w-4 text-center">{item.quantity}</span>
                          <button
                            onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                            className="p-1 text-muted-foreground hover:text-foreground hover:bg-black/5 dark:hover:bg-white/5 rounded transition-colors cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="font-bold text-foreground">₹{(item.price * item.quantity).toLocaleString("en-IN")}</span>
                          <button
                            onClick={() => removeFromCart(item.id)}
                            className="text-muted-foreground hover:text-rose-500 p-1 rounded transition-colors cursor-pointer animate-pulse"
                            title="Remove"
                          >
                            <Trash className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer actions */}
            {cartItems.length > 0 && (
              <div className="p-4 border-t border-border bg-black/5 dark:bg-white/5 space-y-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground font-semibold uppercase">Total Amount</span>
                  <span className="text-lg font-extrabold text-foreground">
                    ₹{cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0).toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setIsCartOpen(false);
                      router.push("/customer/cart");
                    }}
                    className="flex-1 py-3 border border-border hover:bg-black/10 dark:hover:bg-white/10 text-xs font-bold uppercase tracking-wider text-muted-foreground rounded-xl transition-all cursor-pointer"
                  >
                    View Cart Page
                  </button>
                  <button
                    onClick={clearCart}
                    className="py-3 px-4 border border-border hover:bg-black/10 dark:hover:bg-white/10 rounded-xl transition-all cursor-pointer text-xs font-bold text-rose-500 hover:text-rose-600 border-rose-500/10"
                    title="Clear Cart"
                  >
                    Clear
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
