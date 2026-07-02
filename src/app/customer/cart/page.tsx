"use client";

import { useApp } from "@/lib/context";
import Header from "@/components/Header";
import Link from "next/link";
import { Trash2, ShoppingBag, Plus, Minus, ArrowLeft, CreditCard, ShieldCheck, Sparkles } from "lucide-react";

export default function CartPage() {
  const {
    user,
    cartItems,
    cartCount,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    showToast,
    authLoading,
  } = useApp();

  const handleIncrement = (item: any) => {
    updateCartQuantity(item.id, item.quantity + 1);
  };

  const handleDecrement = (item: any) => {
    if (item.quantity > 1) {
      updateCartQuantity(item.id, item.quantity - 1);
    } else {
      removeFromCart(item.id);
    }
  };

  const handleCheckout = () => {
    showToast("Checkout and order placement will be integrated in Phase 5!", "success");
  };

  // Calculations
  const subtotal = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const tax = subtotal * 0.05; // 5% GST
  const delivery = subtotal > 499 || subtotal === 0 ? 0 : 49;
  const grandTotal = subtotal + tax + delivery;

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user || user.role !== "CUSTOMER") {
    return (
      <>
        <Header />
        <div className="max-w-md mx-auto px-4 py-20 text-center flex-1 flex flex-col justify-center items-center">
          <div className="p-4 rounded-full bg-rose-500/10 text-rose-500 mb-4">
            <ShieldCheck className="w-10 h-10" />
          </div>
          <h3 className="text-xl font-bold">Access Denied</h3>
          <p className="text-xs text-muted-foreground mt-2 mb-6">
            Please log in as a Student Customer to access your Hostel Cart.
          </p>
          <Link
            href="/auth/login"
            className="px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold rounded-xl text-xs shadow-md transition-all active:scale-[0.98]"
          >
            Login Now
          </Link>
        </div>
      </>
    );
  }

  return (
    <>
      <Header />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full animate-fade-in flex flex-col">
        {/* Header Title */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
              <ShoppingBag className="w-6 h-6 text-indigo-500" />
              Your Hostel Cart
            </h1>
            <p className="text-xs text-muted-foreground mt-1">
              Manage items you need for your hostel room before placing the order.
            </p>
          </div>
          {cartItems.length > 0 && (
            <button
              onClick={clearCart}
              className="text-xs font-semibold text-rose-500 hover:text-rose-600 hover:underline text-left self-start sm:self-center"
            >
              Clear Entire Cart
            </button>
          )}
        </div>

        {cartItems.length === 0 ? (
          /* Empty State */
          <div className="flex-1 py-16 flex flex-col justify-center items-center text-center glass-panel border border-border rounded-2xl shadow-sm">
            <div className="p-4 rounded-full bg-indigo-500/10 text-indigo-500 mb-4 animate-bounce">
              <ShoppingBag className="w-10 h-10" />
            </div>
            <h3 className="font-bold text-lg text-foreground">Your Cart is Empty</h3>
            <p className="text-xs text-muted-foreground mt-2 max-w-sm leading-relaxed px-4">
              Looks like you haven't added any study gear, room utilities, or bedding essentials to your cart yet.
            </p>
            <Link
              href="/customer/products"
              className="mt-6 inline-flex items-center gap-1.5 px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold rounded-xl text-xs shadow-md transition-all active:scale-[0.98]"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Start Shopping
            </Link>
          </div>
        ) : (
          /* Cart Workspace */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Items List */}
            <div className="lg:col-span-8 space-y-4">
              {cartItems.map((item) => {
                const specStr = Object.entries(item.metadata || {})
                  .map(([k, v]) => `${k}: ${v}`)
                  .join(" / ");

                return (
                  <div
                    key={item.id}
                    className="glass-panel border border-border rounded-2xl p-4 flex flex-col sm:flex-row gap-4 items-center justify-between shadow-sm hover:border-indigo-500/20 transition-all duration-300 animate-scale-in"
                  >
                    {/* Image & Main Info */}
                    <div className="flex items-center gap-4 w-full sm:w-auto">
                      <div className="w-20 h-20 rounded-xl overflow-hidden bg-zinc-100 dark:bg-zinc-800 border border-border flex-shrink-0">
                        <img
                          src={item.primaryImage || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200&q=80"}
                          alt={item.productName}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="text-left flex-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-500">
                          {item.brand}
                        </span>
                        <h4 className="font-bold text-sm text-foreground leading-snug">
                          {item.productName}
                        </h4>
                        {specStr && (
                          <p className="text-[10px] text-muted-foreground mt-0.5 font-medium">
                            {specStr}
                          </p>
                        )}
                        <span className="text-xs font-semibold text-foreground mt-2 block sm:hidden">
                          ₹{item.price.toLocaleString("en-IN")}
                        </span>
                      </div>
                    </div>

                    {/* Actions: Quantity Selector & Pricing */}
                    <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto border-t sm:border-t-0 pt-3 sm:pt-0 border-border/50">
                      {/* Quantity triggers */}
                      <div className="flex items-center bg-black/5 dark:bg-white/5 border border-border rounded-xl p-1">
                        <button
                          onClick={() => handleDecrement(item)}
                          className="p-1 hover:bg-black/10 dark:hover:bg-white/10 rounded-lg text-muted-foreground hover:text-foreground transition-colors"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-3.5 text-xs font-bold text-foreground">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => handleIncrement(item)}
                          className="p-1 hover:bg-black/10 dark:hover:bg-white/10 rounded-lg text-muted-foreground hover:text-foreground transition-colors"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Item Total Pricing */}
                      <div className="text-right hidden sm:block min-w-[80px]">
                        <span className="text-sm font-bold text-foreground block">
                          ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                        </span>
                        <span className="text-[10px] text-muted-foreground">
                          ₹{item.price.toLocaleString("en-IN")} each
                        </span>
                      </div>

                      {/* Remove item */}
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="p-2 text-rose-500 hover:text-rose-600 hover:bg-rose-500/5 dark:hover:bg-rose-500/10 rounded-xl transition-colors"
                        aria-label="Remove item"
                        title="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}

              {/* Continue shopping link */}
              <Link
                href="/customer/products"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-500 hover:text-indigo-600 hover:underline"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Add more items from the catalog
              </Link>
            </div>

            {/* Summary Panel */}
            <div className="lg:col-span-4">
              <div className="glass-panel border border-border rounded-2xl p-6 shadow-md space-y-6">
                <h3 className="text-sm font-bold uppercase tracking-wider text-indigo-500 border-b border-border pb-2 flex items-center gap-1.5">
                  <CreditCard className="w-4 h-4" /> Order Summary
                </h3>

                {/* Subtotals list */}
                <div className="space-y-3.5 text-xs">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Subtotal ({cartCount} items)</span>
                    <span className="font-semibold text-foreground">
                      ₹{subtotal.toLocaleString("en-IN")}
                    </span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Tax Estimate (5% GST)</span>
                    <span className="font-semibold text-foreground">
                      ₹{tax.toLocaleString("en-IN")}
                    </span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Delivery Charges</span>
                    <span className="font-semibold text-foreground">
                      {delivery === 0 ? (
                        <span className="text-emerald-500 font-bold uppercase tracking-wide flex items-center gap-0.5 text-[10px]">
                          <Sparkles className="w-3 h-3 text-amber-500" /> Free
                        </span>
                      ) : (
                        `₹${delivery}`
                      )}
                    </span>
                  </div>

                  {delivery > 0 && (
                    <div className="p-2.5 bg-indigo-500/5 border border-indigo-500/10 rounded-xl text-[10px] text-indigo-500 leading-normal">
                      💡 Add **₹{(500 - subtotal).toLocaleString("en-IN")}** more to your cart to get **FREE Delivery**!
                    </div>
                  )}

                  <div className="border-t border-border pt-4 flex justify-between text-sm font-extrabold text-foreground">
                    <span>Grand Total</span>
                    <span className="text-base text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500">
                      ₹{grandTotal.toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>

                {/* Checkout trigger */}
                <button
                  onClick={handleCheckout}
                  className="w-full flex justify-center py-3.5 px-4 border border-transparent rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 shadow-md shadow-indigo-500/20 active:scale-[0.98] transition-all"
                >
                  Proceed to Checkout
                </button>

                {/* Trust badge */}
                <div className="flex items-center justify-center gap-1.5 text-[10px] text-muted-foreground pt-2 border-t border-border/50">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Secure checkout for Hostel Students</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
