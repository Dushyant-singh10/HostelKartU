"use client";

import React, { createContext, useContext, useState, useEffect, useRef } from "react";
import { api, User, isTokenExpired } from "./api";

// Toast Type
export interface Toast {
  id: string;
  type: "success" | "error" | "info" | "warning";
  message: string;
}

// Context Interface
interface AppContextType {
  user: User | null;
  setUser: (user: User | null) => void;
  logout: () => Promise<void>;
  toasts: Toast[];
  showToast: (message: string, type?: Toast["type"]) => void;
  removeToast: (id: string) => void;
  theme: "light" | "dark";
  toggleTheme: () => void;
  isDemoMode: boolean;
  setDemoMode: (val: boolean) => void;
  cartItems: any[];
  cartCount: number;
  loadCart: () => Promise<void>;
  addToCart: (variationId: string, quantity: number) => Promise<void>;
  updateCartQuantity: (cartItemId: string, quantity: number) => Promise<void>;
  removeFromCart: (cartItemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  
  // Immersive Drawer & System states
  isCartOpen: boolean;
  setIsCartOpen: (val: boolean) => void;
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  recentlyViewed: string[];
  logRecentlyViewed: (productId: string) => void;
  compareList: string[];
  toggleCompare: (productId: string) => void;
  
  authLoading: boolean;
}
const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [authLoading, setAuthLoading] = useState(true);

  // Initialize to safe defaults to prevent server/client hydration mismatch
  const [user, setUserState] = useState<User | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const [isDemoMode, setIsDemoModeState] = useState<boolean>(true);
  const [cartItems, setCartItems] = useState<any[]>([]);

  // Immersive Drawer & System States
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>([]);
  const [compareList, setCompareList] = useState<string[]>([]);

  // Load from local storage on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const handleSessionExpired = () => {
        setUserState(null);
        setCartItems([]);
        const path = window.location.pathname;
        const isProtected = [
          "/customer/cart",
          "/customer/profile",
          "/seller/dashboard",
          "/seller/products",
          "/seller/profile",
          "/admin/dashboard",
          "/admin/categories"
        ].some(route => path.startsWith(route));
        if (isProtected) {
          window.location.href = "/auth/login";
        }
      };
      window.addEventListener("auth_session_expired", handleSessionExpired);

      const handleApiError = (e: Event) => {
        const detail = (e as CustomEvent).detail;
        if (detail) {
          showToast(detail.message, detail.type === "access_denied" ? "warning" : "error");
          if (detail.type === "network_error") {
            setIsDemoModeState(true);
          }
        }
      };
      window.addEventListener("api_error", handleApiError);

      // Load saved theme
      const savedTheme = localStorage.getItem("hk_theme") as "light" | "dark";
      if (savedTheme) {
        setTheme(savedTheme);
      } else {
        const userPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
        setTheme(userPrefersDark ? "dark" : "light");
      }

      // Load saved demo mode
      const savedDemo = api.session.isDemoMode();
      setIsDemoModeState(savedDemo);

      const savedWishlist = localStorage.getItem("hk_wishlist");
      if (savedWishlist) setWishlist(JSON.parse(savedWishlist));

      const savedRecently = localStorage.getItem("hk_recently_viewed");
      if (savedRecently) setRecentlyViewed(JSON.parse(savedRecently));

      const savedCompare = localStorage.getItem("hk_compare");
      if (savedCompare) setCompareList(JSON.parse(savedCompare));

      // Validate current token
      const token = api.session.getToken();
      const isMockToken = token && (token === "demo-session-token" || token.startsWith("mock-jwt-"));
      if (token && (isTokenExpired(token) || (!savedDemo && isMockToken))) {
        api.session.clearToken();
        setUserState(null);
      } else {
        // Auto login in demo mode to make e-commerce interactions instant and frictionless
        const currentUser = api.session.getUser();
        const loggedOut = localStorage.getItem("hk_logged_out") === "true";
        if (!currentUser && savedDemo && !loggedOut) {
          const demoUser: User = {
            id: "cust-1",
            email: "student@hostelkart.com",
            role: "CUSTOMER",
            firstName: "Aryan",
            lastName: "Sharma",
            active: true,
            contact: "9876543210"
          };
          api.session.setUser(demoUser);
          api.session.setToken("demo-session-token");
          setUserState(demoUser);
        } else if (currentUser) {
          setUserState(currentUser);
        }
      }
      setAuthLoading(false);

      return () => {
        window.removeEventListener("auth_session_expired", handleSessionExpired);
        window.removeEventListener("api_error", handleApiError);
      };
    }
  }, []);

  const toggleWishlist = (productId: string) => {
    setWishlist((prev) => {
      let next;
      if (prev.includes(productId)) {
        next = prev.filter((id) => id !== productId);
        showToast("Removed from Wishlist", "info");
      } else {
        next = [...prev, productId];
        showToast("Added to Wishlist", "success");
      }
      localStorage.setItem("hk_wishlist", JSON.stringify(next));
      return next;
    });
  };

  const logRecentlyViewed = (productId: string) => {
    setRecentlyViewed((prev) => {
      const filtered = prev.filter((id) => id !== productId);
      const next = [productId, ...filtered].slice(0, 8);
      localStorage.setItem("hk_recently_viewed", JSON.stringify(next));
      return next;
    });
  };

  const toggleCompare = (productId: string) => {
    setCompareList((prev) => {
      let next;
      if (prev.includes(productId)) {
        next = prev.filter((id) => id !== productId);
        showToast("Removed from comparison", "info");
      } else {
        if (prev.length >= 3) {
          showToast("You can compare up to 3 products at a time", "warning");
          return prev;
        }
        next = [...prev, productId];
        showToast("Added to comparison", "success");
      }
      localStorage.setItem("hk_compare", JSON.stringify(next));
      return next;
    });
  };

  // Ref to hold the counter for toast IDs safely
  const toastCounterRef = useRef(0);

  const loadCart = async () => {
    if (!user || user.role !== "CUSTOMER") {
      setCartItems([]);
      return;
    }
    try {
      const data = await api.get("/customer/cart");
      setCartItems(data || []);
    } catch (e) {
      console.error("Failed to load cart", e);
    }
  };

  const addToCart = async (variationId: string, quantity: number) => {
    if (!user) {
      showToast("Please log in to add items to your cart", "warning");
      return;
    }
    if (user.role !== "CUSTOMER") {
      showToast("Only students can purchase items!", "error");
      return;
    }
    try {
      await api.post("/customer/cart", { productVariationId: variationId, quantity });
      showToast("Added to Hostel Cart", "success");
      await loadCart();
    } catch (e: any) {
      console.error("Failed to add to cart", e);
      showToast(e.message || "Failed to add to cart", "error");
    }
  };

  const updateCartQuantity = async (cartItemId: string, quantity: number) => {
    try {
      await api.put(`/customer/cart/${cartItemId}?quantity=${quantity}`);
      await loadCart();
    } catch (e: any) {
      console.error("Failed to update cart quantity", e);
      showToast(e.message || "Failed to update quantity", "error");
    }
  };

  const removeFromCart = async (cartItemId: string) => {
    try {
      await api.delete(`/customer/cart/${cartItemId}`);
      showToast("Item removed from cart", "info");
      await loadCart();
    } catch (e: any) {
      console.error("Failed to remove from cart", e);
      showToast(e.message || "Failed to remove item", "error");
    }
  };

  const clearCart = async () => {
    try {
      await api.delete("/customer/cart");
      showToast("Cart cleared", "info");
      setCartItems([]);
    } catch (e: any) {
      console.error("Failed to clear cart", e);
      showToast(e.message || "Failed to clear cart", "error");
    }
  };

  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  // Load cart when user changes
  useEffect(() => {
    loadCart();
  }, [user]);

  // Apply dark mode side effects
  useEffect(() => {
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [theme]);

  // Check if backend is active (asynchronous, safe to set state inside callbacks)
  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"}/customer/categories`, { cache: "no-store" })
      .then(() => {
        localStorage.setItem("hk_backend_online", "true");
        // If not explicitly set to demo, disable demo mode
        const explicitDemo = localStorage.getItem("hk_demo_mode");
        if (explicitDemo !== "true") {
          api.session.setDemoMode(false);
          setIsDemoModeState(false);
        }
      })
      .catch(() => {
        localStorage.removeItem("hk_backend_online");
        api.session.setDemoMode(true);
        setIsDemoModeState(true);
      });
  }, []);

  const setUser = (newUser: User | null) => {
    setUserState(newUser);
    if (newUser) {
      api.session.setUser(newUser);
      localStorage.removeItem("hk_logged_out");
    } else {
      api.session.clearToken();
    }
  };

  const logout = async () => {
    try {
      const currentRole = user?.role?.toLowerCase();
      if (currentRole) {
        await api.post(`/${currentRole}/logout`);
      }
    } catch (e) {
      console.warn("Logout endpoint call failed, proceeding to clear local session", e);
    } finally {
      setUser(null);
      api.session.clearToken();
      localStorage.setItem("hk_logged_out", "true");
      showToast("Logged out successfully", "info");
      window.location.href = "/";
    }
  };

  const showToast = (message: string, type: Toast["type"] = "success") => {
    toastCounterRef.current += 1;
    const id = `toast-${toastCounterRef.current}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    
    // Auto-remove after 4 seconds
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    localStorage.setItem("hk_theme", nextTheme);
  };

  const setDemoMode = (val: boolean) => {
    setIsDemoModeState(val);
    api.session.setDemoMode(val);
    localStorage.removeItem("hk_logged_out");
    
    // Clear existing session user/token to avoid leaking between Mock and Live API
    api.session.clearToken();
    setUserState(null);

    showToast(val ? "Switched to Demo Mode (Mock DB)" : "Switched to Live Backend Integration", "warning");
    // Reload page to reset states
    setTimeout(() => {
      window.location.reload();
    }, 500);
  };

  return (
    <AppContext.Provider
      value={{
        user,
        setUser,
        logout,
        toasts,
        showToast,
        removeToast,
        theme,
        toggleTheme,
        isDemoMode,
        setDemoMode,
        cartItems,
        cartCount,
        loadCart,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        isCartOpen,
        setIsCartOpen,
        wishlist,
        toggleWishlist,
        recentlyViewed,
        logRecentlyViewed,
        compareList,
        toggleCompare,
        authLoading,
      }}
    >
      {children}

      {/* Global Toast Overlay */}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 pointer-events-none max-w-sm w-full">
        {toasts.map((toast) => {
          const typeClasses = {
            success: "bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/80 dark:border-emerald-900/50 dark:text-emerald-300",
            error: "bg-red-50 border-red-200 text-red-800 dark:bg-red-950/80 dark:border-red-900/50 dark:text-red-300",
            info: "bg-sky-50 border-sky-200 text-sky-800 dark:bg-sky-950/80 dark:border-sky-900/50 dark:text-sky-300",
            warning: "bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-950/80 dark:border-amber-900/50 dark:text-amber-300",
          };

          return (
            <div
              key={toast.id}
              className={`p-4 rounded-lg border shadow-md flex items-center justify-between pointer-events-auto animate-slide-up transition-all ${typeClasses[toast.type]}`}
            >
              <span className="text-sm font-medium">{toast.message}</span>
              <button
                onClick={() => removeToast(toast.id)}
                className="ml-3 text-current opacity-60 hover:opacity-100 transition-opacity text-xs"
              >
                &times;
              </button>
            </div>
          );
        })}
      </div>
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
}
