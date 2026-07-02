"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useApp } from "@/lib/context";
import { 
  MessageSquare, 
  X, 
  Send, 
  Sparkles, 
  ShoppingCart, 
  ArrowRight, 
  AlertCircle,
  HelpCircle,
  Volume2,
  RefreshCw
} from "lucide-react";

interface ProductReference {
  id: string;
  name: string;
  brand: string;
  price: number;
  marketPrice: number;
  description: string;
}

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  products?: ProductReference[];
  suggestedActions?: string[];
  offline?: boolean;
}

function getVariationId(productId: string): string {
  if (productId === "prod-sony-headphones") return "var-sony-headphones-black";
  if (productId === "prod-led-lamp") return "var-led-lamp-black";
  if (productId === "prod-wildcraft-backpack") return "var-wildcraft-backpack-black";
  return productId.replace("prod-", "var-");
}

function getProductImage(productId: string): string {
  const images: Record<string, string> = {
    "prod-axe-bodywash": "/images/products/axe_bodywash.png",
    "prod-microfiber-towel": "/images/products/microfiber_towel.png",
    "prod-dopp-kit": "/images/products/dopp_kit.png",
    "prod-tide-laundry-bag": "/images/products/laundry_bag.png",
    "prod-detergent-pods": "/images/products/detergent_pods.png",
    "prod-cordless-vacuum": "/images/products/cordless_vacuum.png",
    "prod-ortho-mattress": "/images/products/sleepwell_mattress.png",
    "prod-satin-sheets": "/images/products/satin_sheets.png",
    "prod-command-hooks": "/images/products/command_hooks.png",
    "prod-closet-organizer": "/images/products/closet_organizer.png",
    "prod-coffee-maker": "/images/products/coffee_maker.png",
    "prod-milton-bottle": "/images/products/milton_water_bottle.png",
    "prod-sony-headphones": "/images/products/sony_headphones.png",
    "prod-anker-powerbank": "/images/products/anker_powerbank.png",
    "prod-led-lamp": "/images/products/dimmable_led_lamp.png",
    "prod-floor-ottoman": "/images/products/floor_ottoman.png",
    "prod-wildcraft-backpack": "/images/products/wildcraft_backpack.png",
    "prod-moleskine-notebooks": "/images/products/moleskine_notebooks.png",
    "prod-belkin-extension": "/images/products/belkin_surge_protector.png",
    "prod-ulock-bike": "/images/products/ulock_bike.png",
  };
  return images[productId] || "/images/products/sleepwell_mattress.png";
}

export default function AIChatAssistant() {
  const { addToCart, showToast } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputVal, setInputVal] = useState("");
  const [loading, setLoading] = useState(false);
  const [cartAddingId, setCartAddingId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatWindowRef = useRef<HTMLDivElement>(null);

  // Initialize session message history
  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = sessionStorage.getItem("hk_chat_history");
      if (saved) {
        try {
          setMessages(JSON.parse(saved));
        } catch (e) {
          console.error("Failed to parse chat history", e);
        }
      } else {
        const welcomeMessage: Message = {
          id: "welcome",
          role: "assistant",
          content: "Hi there! 👋 I am your HostelKart AI Assistant. Ask me to compare products, explain features, or find student deals for your room!",
          suggestedActions: [
            "Tell me about mattresses",
            "Block hostel roommate noise",
            "Show laundry detergent pods"
          ]
        };
        setMessages([welcomeMessage]);
      }
    }
  }, []);

  // Sync messages with sessionStorage
  useEffect(() => {
    if (messages.length > 0 && typeof window !== "undefined") {
      sessionStorage.setItem("hk_chat_history", JSON.stringify(messages));
    }
  }, [messages]);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // Accessibility: Focus trap & Escape key listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  const handleSendMessage = async (text: string) => {
    if (!text.trim() || loading) return;

    const userMessage: Message = {
      id: Math.random().toString(),
      role: "user",
      content: text.trim()
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInputVal("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: updatedMessages.map(m => ({ role: m.role, content: m.content })) })
      });

      if (!res.ok) throw new Error("Failed to call chat api");

      const data = await res.json();
      const assistantMessage: Message = {
        id: Math.random().toString(),
        role: "assistant",
        content: data.reply,
        products: data.products,
        suggestedActions: data.suggestedActions,
        offline: data.offline
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (e: any) {
      console.error("Chat call failed:", e);
      const errorMessage: Message = {
        id: Math.random().toString(),
        role: "assistant",
        content: "Sorry, I am having trouble connecting right now. Here are some of our popular products, let me know if you would like to know about them!",
        suggestedActions: ["Compare mattresses", "Compare headphones", "Show desk lamps"]
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async (productId: string) => {
    const varId = getVariationId(productId);
    setCartAddingId(productId);
    try {
      await addToCart(varId, 1);
    } catch (error: any) {
      showToast(error.message || "Failed to add item. Out of stock?", "error");
    } finally {
      setCartAddingId(null);
    }
  };

  const handleClearHistory = () => {
    const welcomeMessage: Message = {
      id: "welcome",
      role: "assistant",
      content: "Chat history cleared. How can I help you set up your hostel room today?",
      suggestedActions: [
        "Tell me about mattresses",
        "Block hostel roommate noise",
        "Show laundry detergent pods"
      ]
    };
    setMessages([welcomeMessage]);
    sessionStorage.removeItem("hk_chat_history");
  };

  return (
    <div className="fixed bottom-6 right-6 z-40 select-none font-sans">
      {/* Floating Chat Trigger Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-tr from-indigo-600 to-indigo-500 text-white shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer animate-fade-in relative group"
          aria-label="Open AI Chat Assistant"
        >
          <MessageSquare className="h-6 w-6 group-hover:rotate-6 transition-transform" />
          <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-sky-500"></span>
          </span>
        </button>
      )}

      {/* Expanded Chat Assistant Window */}
      {isOpen && (
        <div
          ref={chatWindowRef}
          className="w-[360px] sm:w-[400px] h-[580px] rounded-3xl flex flex-col bg-white/95 dark:bg-zinc-950/95 backdrop-blur-xl border border-zinc-200/50 dark:border-zinc-800/80 shadow-2xl overflow-hidden animate-slide-up transition-all duration-300 text-left"
          role="dialog"
          aria-modal="true"
          aria-label="AI Chat Assistant Panel"
        >
          {/* Header Panel */}
          <div className="px-5 py-4 border-b border-zinc-200/50 dark:border-zinc-800/50 bg-gradient-to-r from-indigo-600/5 to-violet-600/5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-tr from-indigo-600 to-indigo-500 text-white shadow-md">
                <Sparkles className="h-5 w-5 animate-pulse" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-zinc-800 dark:text-zinc-100 flex items-center gap-1.5">
                  HostelKart AI
                  <span className="text-[9px] uppercase tracking-widest px-1.5 py-0.5 bg-indigo-500/10 text-indigo-500 rounded-md font-bold">
                    v2.5
                  </span>
                </h3>
                <p className="text-[10px] text-zinc-500 dark:text-zinc-400 font-medium">Online Shopping Guide</p>
              </div>
            </div>
            
            <div className="flex items-center gap-1">
              {/* Clear history button */}
              <button
                onClick={handleClearHistory}
                title="Clear History"
                className="p-2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer"
                aria-label="Clear chat history"
              >
                <RefreshCw className="h-4 w-4" />
              </button>
              
              {/* Close Button */}
              <button
                onClick={() => setIsOpen(false)}
                className="p-2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer"
                aria-label="Close Chat Panel"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Messages Scroll Area */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 scrollbar-thin dark:scrollbar-track-zinc-950">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex flex-col max-w-[85%] ${
                  message.role === "user" ? "ml-auto items-end" : "mr-auto items-start"
                }`}
              >
                {/* Bubble Text */}
                <div
                  className={`px-4 py-3 rounded-2xl text-xs leading-relaxed font-semibold ${
                    message.role === "user"
                      ? "bg-indigo-600 text-white rounded-br-none shadow-md shadow-indigo-600/10"
                      : "bg-zinc-100 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200 rounded-bl-none border border-zinc-200/20 dark:border-zinc-800/40"
                  }`}
                >
                  {message.content}
                  
                  {message.offline && (
                    <span className="block mt-1 text-[9px] text-zinc-400 dark:text-zinc-500 font-medium italic">
                      ⚡ running in offline local mode
                    </span>
                  )}
                </div>

                {/* Associated Products Comparison Cards */}
                {message.products && message.products.length > 0 && (
                  <div className="w-full mt-3 space-y-3">
                    {message.products.map((product) => {
                      const discount = product.marketPrice - product.price;
                      return (
                        <div
                          key={product.id}
                          className="w-full bg-white dark:bg-zinc-900/60 rounded-2xl border border-zinc-200/40 dark:border-zinc-800/60 p-3 flex gap-3 shadow-md hover:border-indigo-500/30 transition-all duration-300"
                        >
                          <img
                            src={getProductImage(product.id)}
                            alt={product.name}
                            className="w-16 h-16 rounded-xl object-contain bg-zinc-50 dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-900 flex-shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <span className="text-[9px] text-indigo-500 font-bold uppercase tracking-wider">
                              {product.brand}
                            </span>
                            <h4 className="text-[11px] font-bold text-zinc-800 dark:text-zinc-100 truncate">
                              {product.name}
                            </h4>
                            <p className="text-[10px] text-zinc-500 dark:text-zinc-400 line-clamp-1 mt-0.5 font-medium">
                              {product.description}
                            </p>

                            {/* Pricing comparison grid */}
                            <div className="mt-2 flex items-center justify-between gap-1 flex-wrap">
                              <div className="flex items-center gap-1.5">
                                <span className="text-xs font-extrabold text-zinc-800 dark:text-zinc-200">
                                  ₹{product.price.toLocaleString("en-IN")}
                                </span>
                                <span className="text-[10px] text-zinc-400 line-through">
                                  ₹{product.marketPrice.toLocaleString("en-IN")}
                                </span>
                                {discount > 0 && (
                                  <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 font-extrabold">
                                    Save ₹{discount}
                                  </span>
                                )}
                              </div>
                              <span className="text-[9px] text-emerald-500 font-bold bg-emerald-500/5 px-1 py-0.5 rounded-md">
                                Best Deal
                              </span>
                            </div>

                            {/* Actions block */}
                            <div className="mt-2.5 flex items-center gap-2">
                              <button
                                onClick={() => handleAddToCart(product.id)}
                                disabled={cartAddingId === product.id}
                                className="flex-1 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-[9px] font-extrabold shadow flex items-center justify-center gap-1 hover:scale-[1.02] active:scale-95 transition-all cursor-pointer disabled:opacity-50"
                              >
                                {cartAddingId === product.id ? (
                                  "Adding..."
                                ) : (
                                  <>
                                    <ShoppingCart className="h-2.5 w-2.5" /> Add to Cart
                                  </>
                                )}
                              </button>
                              
                              <Link
                                href={`/customer/products/${product.id}`}
                                className="px-2.5 py-1.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 rounded-lg text-[9px] font-extrabold flex items-center justify-center gap-0.5 transition-colors cursor-pointer"
                              >
                                Details <ArrowRight className="h-2.5 w-2.5" />
                              </Link>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Suggested Action Chips */}
                {message.suggestedActions && message.suggestedActions.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2.5 w-full">
                    {message.suggestedActions.map((action, i) => (
                      <button
                        key={i}
                        onClick={() => handleSendMessage(action)}
                        className="text-[10px] font-bold py-1 px-2.5 bg-indigo-500/5 border border-indigo-500/10 text-indigo-500 hover:bg-indigo-500/15 rounded-xl cursor-pointer hover:scale-[1.02] active:scale-95 transition-all text-left truncate max-w-full"
                      >
                        {action}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {/* Simulated AI Typing Loader */}
            {loading && (
              <div className="flex items-center gap-2 mr-auto items-start max-w-[85%]">
                <div className="flex items-center gap-1 bg-zinc-100 dark:bg-zinc-900 border border-zinc-200/20 dark:border-zinc-800/40 p-3 rounded-2xl rounded-bl-none max-w-[80px]">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-bounce [animation-delay:-0.3s]"></div>
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-bounce [animation-delay:-0.15s]"></div>
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-bounce"></div>
                </div>
                <span className="sr-only" aria-live="polite">AI is generating response...</span>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Form input bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage(inputVal);
            }}
            className="p-3 border-t border-zinc-200/50 dark:border-zinc-800/50 bg-gradient-to-b from-transparent to-zinc-50/20 dark:to-zinc-950/20 flex gap-2 items-center"
          >
            <input
              type="text"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              placeholder="Ask about cots, towels, headphones..."
              disabled={loading}
              className="flex-1 min-w-0 px-3.5 py-2.5 bg-zinc-100 hover:bg-zinc-100/80 focus:bg-white dark:bg-zinc-900 dark:hover:bg-zinc-900/80 dark:focus:bg-zinc-950 border border-transparent focus:border-indigo-500 text-xs font-semibold text-zinc-800 dark:text-zinc-100 rounded-2xl outline-none transition-all placeholder-zinc-400 focus:shadow-md"
              aria-label="Type your message"
            />
            <button
              type="submit"
              disabled={!inputVal.trim() || loading}
              className="h-10 w-10 flex items-center justify-center rounded-2xl bg-indigo-600 text-white shadow hover:bg-indigo-500 active:scale-95 transition-all disabled:opacity-40 disabled:scale-100 cursor-pointer flex-shrink-0"
              aria-label="Send message"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
