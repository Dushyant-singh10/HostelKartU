"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api, Category } from "@/lib/api";
import { useApp } from "@/lib/context";
import Header from "@/components/Header";
import { 
  Search, 
  ArrowRight, 
  Star, 
  Heart, 
  Check, 
  Sparkles, 
  BookOpen, 
  Home, 
  ShoppingCart, 
  Eye, 
  ChevronRight, 
  HelpCircle, 
  Info,
  Layers,
  Sparkle,
  Monitor,
  CheckCircle2,
  X
} from "lucide-react";

// Hook to detect screen size / touch device for mobile bypass
function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const checkMobile = () => {
      const touchCheck = window.matchMedia("(pointer: coarse)").matches;
      const widthCheck = window.innerWidth < 768;
      setIsMobile(touchCheck || widthCheck);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);
  return isMobile;
}

export default function HomePage() {
  const router = useRouter();
  const isMobile = useIsMobile();
  const { showToast, addToCart, toggleWishlist, wishlist } = useApp();

  const [categories, setCategories] = useState<Category[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  // Hero Parallax / Mouse tracker state
  const heroRef = useRef<HTMLDivElement>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [scrollY, setScrollY] = useState(0);

  // Quick view state
  const [quickViewProduct, setQuickViewProduct] = useState<any | null>(null);

  // Magnetic button offsets
  const [magneticOffsets, setMagneticOffsets] = useState<Record<string, { x: number; y: number }>>({});

  // Room Builder States
  const [roomBuilderItems, setRoomBuilderItems] = useState({
    mattress: true,
    lamp: true,
    headphones: false,
    bottle: true,
    backpack: false,
    surge: true,
  });
  const [isBuilderOpen, setIsBuilderOpen] = useState(false);

  // Scroll reveal intersections
  const [visibleSections, setVisibleSections] = useState<Record<string, boolean>>({});

  useEffect(() => {
    async function loadData() {
      try {
        const cats = await api.get("/customer/categories");
        setCategories(cats || []);

        const response = await api.get("/customer/products");
        const list = response?.data?.content || [];
        // Match specific high-quality products for homepage
        const filtered = list.filter((p: any) => 
          p.id === "prod-ortho-mattress" || 
          p.id === "prod-sony-headphones" || 
          p.id === "prod-led-lamp" || 
          p.id === "prod-wildcraft-backpack"
        );
        setFeaturedProducts(filtered.length > 0 ? filtered : list.slice(0, 4));
      } catch (err) {
        console.error("Failed to load homepage data:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  // Track scroll position for hero depth expansion & Scroll Reveal
  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Intersection Observers for Scroll Reveal
  useEffect(() => {
    const sections = ["categories-section", "featured-section", "starter-kits-section", "room-builder-teaser"];
    const observers = sections.map(id => {
      const el = document.getElementById(id);
      if (!el) return null;

      const observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) {
          setVisibleSections(prev => ({ ...prev, [id]: true }));
        }
      }, { threshold: 0.1 });

      observer.observe(el);
      return { observer, el };
    });

    return () => {
      observers.forEach(item => {
        if (item) item.observer.unobserve(item.el);
      });
    };
  }, [loading]);

  const handleHeroMouseMove = (e: React.MouseEvent) => {
    if (isMobile || !heroRef.current) return;
    const rect = heroRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Normalize to center coordinates (-0.5 to 0.5)
    const normX = (x / rect.width) - 0.5;
    const normY = (y / rect.height) - 0.5;
    
    setMousePos({ x: normX, y: normY });
    
    // Spotlight variables
    heroRef.current.style.setProperty("--x", `${x}px`);
    heroRef.current.style.setProperty("--y", `${y}px`);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery) return;
    router.push(`/customer/products?query=${encodeURIComponent(searchQuery)}`);
  };

  // 3D Card Tilt on Hover helper
  const [tiltAngles, setTiltAngles] = useState<Record<string, { rx: number; ry: number }>>({});
  const handleCardMouseMove = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    if (isMobile) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    // Limit rotation to maximum 12 degrees
    const rx = -(y / (rect.height / 2)) * 12;
    const ry = (x / (rect.width / 2)) * 12;
    setTiltAngles(prev => ({ ...prev, [id]: { rx, ry } }));
  };

  const handleCardMouseLeave = (id: string) => {
    setTiltAngles(prev => ({ ...prev, [id]: { rx: 0, ry: 0 } }));
  };

  // Magnetic Button hover helpers
  const handleMagneticMove = (e: React.MouseEvent<HTMLButtonElement>, id: string) => {
    if (isMobile) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    // Drift maximum of 10px towards mouse
    setMagneticOffsets(prev => ({ ...prev, [id]: { x: x * 0.35, y: y * 0.35 } }));
  };

  const handleMagneticLeave = (id: string) => {
    setMagneticOffsets(prev => ({ ...prev, [id]: { x: 0, y: 0 } }));
  };

  // Room builder list data
  const roomBuilderItemsList = [
    { key: "mattress", label: "Sleepwell Mattress", price: 3899, variationId: "var-ortho-mattress", img: "/images/products/sleepwell_mattress.png", layer: "mattress" },
    { key: "lamp", label: "Dimmable LED Lamp", price: 999, variationId: "var-led-lamp-black", img: "/images/products/dimmable_led_lamp.png", layer: "lamp" },
    { key: "bottle", label: "Milton Insulated Bottle", price: 799, variationId: "var-milton-bottle", img: "/images/products/milton_water_bottle.png", layer: "bottle" },
    { key: "headphones", label: "Sony ANC Headphones", price: 19999, variationId: "var-sony-headphones-black", img: "/images/products/sony_headphones.png", layer: "headphones" },
    { key: "backpack", label: "Wildcraft Alpinist Backpack", price: 2499, variationId: "var-wildcraft-backpack-black", img: "/images/products/wildcraft_backpack.png", layer: "backpack" },
    { key: "surge", label: "Belkin Surge Protector", price: 199, variationId: "var-belkin-extension", img: "/images/products/belkin_surge_protector.png", layer: "surge" },
  ];

  // Calculate room builder totals & discounts
  const selectedBuilderItems = roomBuilderItemsList.filter(item => roomBuilderItems[item.key as keyof typeof roomBuilderItems]);
  const rawTotal = selectedBuilderItems.reduce((acc, item) => acc + item.price, 0);
  const bundleDiscountActive = selectedBuilderItems.length >= 3;
  const finalTotal = bundleDiscountActive ? rawTotal * 0.9 : rawTotal;

  // Add all checked Room Builder products to cart
  const handleAddRoomBuilderToCart = async () => {
    try {
      showToast("Adding room essentials to cart...", "info");
      for (const item of selectedBuilderItems) {
        await addToCart(item.variationId, 1);
      }
      showToast(`Added ${selectedBuilderItems.length} room essentials to your cart!`, "success");
      setIsBuilderOpen(false);
    } catch (err) {
      console.error(err);
      showToast("Error adding bundle to cart", "error");
    }
  };

  // Starter bundle presets adding logic
  const handleAddStarterKit = async (kitName: string, itemsList: { variationId: string; quantity: number }[]) => {
    try {
      showToast(`Adding ${kitName} to cart...`, "info");
      for (const item of itemsList) {
        await addToCart(item.variationId, item.quantity);
      }
      showToast(`${kitName} added successfully! Check your Cart Drawer.`, "success");
    } catch (err) {
      console.error(err);
      showToast("Failed to add bundle kit", "error");
    }
  };

  // Hero floating item styles
  // Expand separation in Z space relative to scroll
  const getZOffset = (baseZ: number, scrollMultiplier: number) => {
    if (isMobile) return `translateZ(0px)`;
    const factor = Math.min(scrollY * scrollMultiplier, 120);
    return `translateZ(${baseZ + factor}px)`;
  };

  return (
    <>
      <Header />
      <div className="flex-1 flex flex-col transition-all duration-300 relative select-none">
        
        {/* Animated background particles for hero */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
          <div className="absolute top-[20%] left-[10%] w-[30vw] h-[30vw] rounded-full bg-indigo-500/5 blur-[120px] animate-pulse" />
          <div className="absolute top-[50%] right-[5%] w-[25vw] h-[25vw] rounded-full bg-purple-500/5 blur-[100px] animate-pulse" style={{ animationDelay: "2s" }} />
          <div className="absolute bottom-[10%] left-[30%] w-[35vw] h-[35vw] rounded-full bg-pink-500/3 blur-[140px] animate-pulse" style={{ animationDelay: "4s" }} />
        </div>

        {/* Hero Section */}
        <section 
          ref={heroRef}
          onMouseMove={handleHeroMouseMove}
          className="relative overflow-hidden py-16 md:py-24 lg:py-32 bg-gradient-to-b from-indigo-950/10 via-background to-background border-b border-border z-10 spotlight-glow"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            
            {/* Left side: Text inputs with stagger delays */}
            <div className="space-y-6 text-left relative z-20">
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold animate-slide-up-stagger" style={{ animationDelay: "100ms" }}>
                <Sparkles className="w-3.5 h-3.5 text-indigo-400 animate-pulse" /> Premium 3D Shopping Experience
              </div>
              
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-foreground leading-[1.08] animate-slide-up-stagger" style={{ animationDelay: "200ms" }}>
                Everything You Need, <br />
                <span className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 bg-clip-text text-transparent drop-shadow-sm font-black">
                  Direct to Your Hostel Room.
                </span>
              </h1>
              
              <p className="text-sm sm:text-base md:text-lg text-muted-foreground max-w-xl animate-slide-up-stagger leading-relaxed" style={{ animationDelay: "300ms" }}>
                HostelKart bridges the gap between campus arrivals and complete comfort. Skip the transport hassle: secure high-quality bedding, desk tech, student electronics, and utility kits before you pack.
              </p>

              {/* Expandable Search Input */}
              <form onSubmit={handleSearch} className="max-w-md animate-slide-up-stagger" style={{ animationDelay: "400ms" }}>
                <div className="relative flex items-center group">
                  <input
                    type="text"
                    placeholder="Search orthopaedic mattresses, LED lamps, surge cords..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="block w-full pl-4 pr-12 py-3.5 bg-card/40 border border-border group-hover:border-indigo-500/50 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/25 rounded-2xl text-xs focus:outline-none transition-all shadow-lg placeholder:text-muted-foreground/50 backdrop-blur-md"
                  />
                  <button
                    type="submit"
                    className="absolute right-2 p-2 bg-gradient-to-tr from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl transition-all shadow-md active:scale-95 cursor-pointer"
                  >
                    <Search className="w-4 h-4" />
                  </button>
                </div>
              </form>

              {/* Action buttons */}
              <div className="flex flex-wrap items-center gap-4 pt-2 animate-slide-up-stagger" style={{ animationDelay: "500ms" }}>
                <Link
                  href="/customer/products"
                  className="inline-flex items-center gap-1.5 py-3 px-6 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/35 transition-all transform hover:-translate-y-0.5"
                >
                  Start Shopping <ArrowRight className="w-4 h-4" />
                </Link>
                
                <button
                  onClick={() => setIsBuilderOpen(true)}
                  className="inline-flex items-center gap-1.5 py-3 px-6 rounded-xl text-xs font-bold text-indigo-500 dark:text-indigo-400 bg-indigo-500/5 hover:bg-indigo-500/10 border border-indigo-500/10 hover:border-indigo-500/20 shadow-sm transition-all transform hover:-translate-y-0.5 cursor-pointer"
                >
                  <Layers className="w-4 h-4" /> Try Room Builder
                </button>
              </div>
            </div>

            {/* Right side: 3D Parallax Product Showcase */}
            <div className="relative h-[320px] sm:h-[400px] lg:h-[450px] flex items-center justify-center perspective-1000 z-10">
              <div 
                className="relative w-full max-w-[340px] aspect-square preserve-3d transition-transform duration-300 ease-out flex items-center justify-center"
                style={!isMobile ? {
                  transform: `rotateX(${-mousePos.y * 30}deg) rotateY(${mousePos.x * 30}deg)`
                } : undefined}
              >
                {/* 1. Base Layer: Mattress (Bottom) */}
                <div 
                  className="absolute w-60 h-36 bg-zinc-200/25 dark:bg-zinc-800/25 border border-border rounded-xl preserve-3d transition-transform duration-300 cursor-pointer overflow-hidden shadow-2xl flex flex-col justify-between"
                  style={{
                    transform: `translateY(70px) rotateX(60deg) rotateZ(-30deg) ${getZOffset(0, 0.05)}`,
                  }}
                  onClick={() => router.push("/customer/products/prod-ortho-mattress")}
                >
                  <img 
                    src="/images/products/sleepwell_mattress.png" 
                    className="w-full h-full object-cover opacity-90 hover:opacity-100 transition-opacity"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent p-3 flex flex-col justify-end text-white">
                    <span className="text-[8px] font-bold uppercase tracking-widest text-indigo-300">Sleepwell</span>
                    <span className="text-[10px] font-bold truncate">Orthopedic Mattress</span>
                  </div>
                </div>

                {/* 2. Middle Layer: Backpack (Floating) */}
                <div 
                  className="absolute w-28 h-40 bg-zinc-200/20 dark:bg-zinc-800/20 border border-border rounded-xl preserve-3d transition-transform duration-300 cursor-pointer overflow-hidden shadow-2xl"
                  style={{
                    transform: `translateX(-60px) translateY(-50px) rotateY(-15deg) ${getZOffset(40, 0.12)}`,
                  }}
                  onClick={() => router.push("/customer/products/prod-wildcraft-backpack")}
                >
                  <img 
                    src="/images/products/wildcraft_backpack.png" 
                    className="w-full h-full object-cover opacity-95"
                  />
                  <div className="absolute bottom-0 left-0 right-0 bg-black/60 p-2 text-white text-[9px] font-semibold text-center truncate">
                    Wildcraft 45L Pack
                  </div>
                </div>

                {/* 3. Mid-Top Layer: Desk Lamp */}
                <div 
                  className="absolute w-24 h-36 bg-zinc-200/20 dark:bg-zinc-800/20 border border-border rounded-xl preserve-3d transition-transform duration-300 cursor-pointer overflow-hidden shadow-xl"
                  style={{
                    transform: `translateX(70px) translateY(-80px) rotateY(15deg) ${getZOffset(70, 0.18)}`,
                  }}
                  onClick={() => router.push("/customer/products/prod-led-lamp")}
                >
                  <img 
                    src="/images/products/dimmable_led_lamp.png" 
                    className="w-full h-full object-cover opacity-95"
                  />
                  <div className="absolute bottom-0 left-0 right-0 bg-black/60 p-1.5 text-white text-[8px] font-semibold text-center truncate">
                    Dimmable Led Lamp
                  </div>
                </div>

                {/* 4. Top Layer: Sony ANC Headphones */}
                <div 
                  className="absolute w-28 h-28 bg-zinc-200/30 dark:bg-zinc-800/30 border border-border rounded-full preserve-3d transition-transform duration-300 cursor-pointer overflow-hidden shadow-lg animate-float-slow flex items-center justify-center p-2 backdrop-blur-sm"
                  style={{
                    transform: `translateX(20px) translateY(20px) ${getZOffset(100, 0.24)}`,
                  }}
                  onClick={() => router.push("/customer/products/prod-sony-headphones")}
                >
                  <img 
                    src="/images/products/sony_headphones.png" 
                    className="w-4/5 h-4/5 object-contain"
                  />
                  <span className="absolute top-1 bg-indigo-500 text-white font-extrabold text-[7px] px-1.5 py-0.5 rounded-full uppercase">Sony XM4</span>
                </div>

                {/* 5. Front-most Layer: Water Bottle */}
                <div 
                  className="absolute w-14 h-32 bg-transparent preserve-3d transition-transform duration-300 cursor-pointer overflow-hidden animate-float-medium"
                  style={{
                    transform: `translateX(-90px) translateY(80px) rotateZ(10deg) ${getZOffset(130, 0.3)}`,
                  }}
                  onClick={() => router.push("/customer/products/prod-milton-bottle")}
                >
                  <img 
                    src="/images/products/milton_water_bottle.png" 
                    className="w-full h-full object-contain filter drop-shadow-[0_15px_15px_rgba(0,0,0,0.4)]"
                  />
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* Categories Section with 3D Tilt Cards */}
        <section 
          id="categories-section" 
          className={`py-20 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 transition-all duration-700 reveal-hidden ${
            visibleSections["categories-section"] ? "reveal-visible" : ""
          }`}
        >
          <div className="flex items-end justify-between mb-10 border-b border-border pb-4">
            <div>
              <span className="text-xs font-bold text-indigo-500 uppercase tracking-widest flex items-center gap-1">
                <Sparkle className="w-3 h-3 text-indigo-500 fill-current" /> Browse Campus Collections
              </span>
              <h2 className="text-3xl font-black text-foreground mt-2">Dorm Catalog Categories</h2>
              <p className="text-xs text-muted-foreground mt-1">Explore optimized products for study, sleep, storage and clean living.</p>
            </div>
            <Link
              href="/customer/products"
              className="text-xs font-bold text-indigo-500 hover:text-indigo-600 flex items-center gap-1 group"
            >
              Explore Full Shop <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6">
            {loading ? (
              Array.from({ length: 5 }).map((_, idx) => (
                <div key={idx} className="h-44 bg-card border border-border animate-pulse rounded-2xl" />
              ))
            ) : categories.length > 0 ? (
              categories.map((cat, idx) => {
                const angle = tiltAngles[cat.id] || { rx: 0, ry: 0 };
                
                let displayImg = "/images/products/sleepwell_mattress.png";
                const nameLower = cat.name.toLowerCase();
                if (nameLower.includes("bath")) displayImg = "/images/products/dopp_kit.png";
                else if (nameLower.includes("cleaning")) displayImg = "/images/products/cordless_vacuum.png";
                else if (nameLower.includes("decor") || nameLower.includes("furniture")) displayImg = "/images/products/floor_ottoman.png";
                else if (nameLower.includes("kitchen") || nameLower.includes("dining")) displayImg = "/images/products/coffee_maker.png";
                else if (nameLower.includes("class")) displayImg = "/images/products/moleskine_notebooks.png";
                else if (nameLower.includes("electronics")) displayImg = "/images/products/sony_headphones.png";
                else if (nameLower.includes("storage")) displayImg = "/images/products/closet_organizer.png";
                else if (nameLower.includes("extras")) displayImg = "/images/products/ulock_bike.png";
                else if (nameLower.includes("bed")) displayImg = "/images/products/sleepwell_mattress.png";

                return (
                  <Link
                    key={cat.id}
                    href={`/customer/products?categoryId=${cat.id}`}
                    onMouseMove={(e) => handleCardMouseMove(e, cat.id)}
                    onMouseLeave={() => handleCardMouseLeave(cat.id)}
                    className="glass-panel border border-border hover:border-indigo-500/40 rounded-2xl p-5 flex flex-col justify-between group relative overflow-hidden transition-all duration-300 shadow-sm preserve-3d"
                    style={!isMobile ? {
                      transform: `perspective(1000px) rotateX(${angle.rx}deg) rotateY(${angle.ry}deg)`,
                      transition: "transform 0.1s ease-out, border-color 0.3s"
                    } : undefined}
                  >
                    {/* Shadow overlay glow */}
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(99,102,241,0.1),transparent_70%)] opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

                    <div 
                      className="w-12 h-12 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center group-hover:bg-indigo-500 group-hover:text-white transition-all duration-300 translate-z-20 shadow-sm"
                    >
                      <Home className="w-5 h-5" />
                    </div>

                    <div className="mt-8 translate-z-30">
                      <h3 className="font-extrabold text-sm text-foreground group-hover:text-indigo-500 transition-colors">{cat.name}</h3>
                      <p className="text-[10px] text-muted-foreground mt-1 tracking-wider uppercase">View Catalog</p>
                    </div>

                    <div className="absolute right-[-10px] bottom-[-10px] w-24 h-24 opacity-15 group-hover:opacity-30 group-hover:scale-105 transition-all duration-300 pointer-events-none translate-z-10">
                      <img src={displayImg} className="w-full h-full object-contain filter grayscale" />
                    </div>
                  </Link>
                );
              })
            ) : (
              <div className="col-span-full text-center py-6 text-xs text-muted-foreground">
                No categories seeded. Run the backend or click "Toggle Demo Mode".
              </div>
            )}
          </div>
        </section>

        {/* Featured Products Grid with Magnetic Buttons and Reflection effects */}
        <section 
          id="featured-section"
          className={`py-20 border-t border-border bg-black/[0.01] dark:bg-white/[0.01] transition-all duration-700 reveal-hidden ${
            visibleSections["featured-section"] ? "reveal-visible" : ""
          }`}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between mb-10 pb-4">
              <div>
                <span className="text-xs font-bold text-purple-500 uppercase tracking-widest flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-purple-500" /> Hot Campus Essentials
                </span>
                <h2 className="text-3xl font-black text-foreground mt-2">Student Featured Picks</h2>
                <p className="text-xs text-muted-foreground mt-1">High-quality products vetted and reviewed by verified hostel residents.</p>
              </div>
              <Link
                href="/customer/products"
                className="text-xs font-bold text-indigo-500 hover:text-indigo-600 flex items-center gap-1 group"
              >
                View All {featuredProducts.length} items <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {loading ? (
                Array.from({ length: 4 }).map((_, idx) => (
                  <div key={idx} className="h-80 bg-card border border-border animate-pulse rounded-2xl" />
                ))
              ) : featuredProducts.length > 0 ? (
                featuredProducts.map((prod) => {
                  const hasDetails = prod.variations && prod.variations.length > 0;
                  const primaryImg = hasDetails ? prod.variations[0].primaryImage : prod.image;
                  const price = hasDetails ? prod.variations[0].price : prod.minPrice;
                  const varId = hasDetails ? prod.variations[0].id : "";

                  const magIdCart = `cart-${prod.id}`;
                  const magIdWish = `wish-${prod.id}`;
                  const offsetCart = magneticOffsets[magIdCart] || { x: 0, y: 0 };
                  const offsetWish = magneticOffsets[magIdWish] || { x: 0, y: 0 };

                  const isWishlisted = wishlist.includes(prod.id);

                  return (
                    <div
                      key={prod.id}
                      className="glass-panel border border-border hover:border-indigo-500/30 rounded-2xl overflow-hidden group flex flex-col transform hover:-translate-y-2 transition-all duration-300 shadow-sm relative"
                    >
                      {/* Reflection shine sweep effect on card hover */}
                      <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 dark:via-white/5 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 ease-out pointer-events-none" />

                      {/* Product Image Panel */}
                      <div className="relative aspect-square w-full overflow-hidden bg-zinc-200/20 dark:bg-zinc-800/10 border-b border-border flex items-center justify-center p-6">
                        <img
                          src={primaryImg || prod.image}
                          alt={prod.name}
                          className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-500"
                        />
                        
                        {/* Hover Quick View Trigger */}
                        <div className="absolute inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => setQuickViewProduct(prod)}
                            className="bg-white dark:bg-zinc-900 text-foreground text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-1.5 shadow-lg border border-border active:scale-95 transition-transform cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5 text-indigo-500" /> Quick Inspect
                          </button>
                        </div>
                      </div>

                      {/* Info Panel */}
                      <div className="p-5 flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex justify-between items-center text-[10px] uppercase font-extrabold tracking-wider text-muted-foreground">
                            <span>{prod.brand}</span>
                            <span className="text-emerald-500 dark:text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded-full border border-emerald-500/15">Vetted</span>
                          </div>
                          
                          <Link href={`/customer/products/${prod.id}`}>
                            <h3 className="font-extrabold text-sm text-foreground mt-2 line-clamp-1 hover:text-indigo-500 transition-colors">
                              {prod.name}
                            </h3>
                          </Link>
                          
                          <p className="text-xs text-muted-foreground mt-2 line-clamp-2 leading-relaxed">
                            {prod.description}
                          </p>
                        </div>

                        <div className="flex items-center justify-between mt-5 pt-4 border-t border-border/40">
                          <div className="flex flex-col text-left">
                            <span className="text-[9px] uppercase tracking-wider text-muted-foreground">Price</span>
                            <span className="text-sm font-black text-foreground">
                              ₹{price?.toLocaleString("en-IN")}
                            </span>
                          </div>

                          {/* Action Buttons with Magnetic Drift */}
                          <div className="flex gap-2">
                            {/* Toggle Wishlist button */}
                            <button
                              onClick={() => toggleWishlist(prod.id)}
                              onMouseMove={(e) => handleMagneticMove(e, magIdWish)}
                              onMouseLeave={() => handleMagneticLeave(magIdWish)}
                              className={`p-2 rounded-xl border border-border transition-all cursor-pointer bg-card/60 shadow-sm ${
                                isWishlisted 
                                  ? "text-rose-500 bg-rose-500/5 border-rose-500/20" 
                                  : "text-muted-foreground hover:text-foreground hover:bg-black/5 dark:hover:bg-white/5"
                              }`}
                              style={!isMobile ? {
                                transform: `translate3d(${offsetWish.x}px, ${offsetWish.y}px, 0)`,
                                transition: "transform 0.1s ease-out, border-color 0.2s"
                              } : undefined}
                              title="Add to Wishlist"
                            >
                              <Heart className={`w-3.5 h-3.5 ${isWishlisted ? "fill-current" : ""}`} />
                            </button>

                            {/* Add to Cart button */}
                            <button
                              onClick={() => {
                                if (varId) {
                                  addToCart(varId, 1);
                                  showToast("Added to Cart Drawer!", "success");
                                } else {
                                  router.push(`/customer/products/${prod.id}`);
                                }
                              }}
                              onMouseMove={(e) => handleMagneticMove(e, magIdCart)}
                              onMouseLeave={() => handleMagneticLeave(magIdCart)}
                              className="p-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl shadow-md shadow-indigo-500/10 hover:shadow-indigo-500/20 transition-all cursor-pointer flex items-center justify-center"
                              style={!isMobile ? {
                                transform: `translate3d(${offsetCart.x}px, ${offsetCart.y}px, 0)`,
                                transition: "transform 0.1s ease-out"
                              } : undefined}
                              title="Add to Cart"
                            >
                              <ShoppingCart className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="col-span-full text-center py-12 text-sm text-muted-foreground">
                  No featured items.
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Curated Hostel Starter Kits Section */}
        <section 
          id="starter-kits-section"
          className={`py-20 border-t border-border w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 transition-all duration-700 reveal-hidden ${
            visibleSections["starter-kits-section"] ? "reveal-visible" : ""
          }`}
        >
          <div className="text-center max-w-xl mx-auto mb-16">
            <span className="text-xs font-bold text-indigo-500 uppercase tracking-widest flex items-center justify-center gap-1">
              <Layers className="w-3.5 h-3.5" /> Direct Room Bundles
            </span>
            <h2 className="text-3xl font-black text-foreground mt-2">Curated Hostel Starter Kits</h2>
            <p className="text-xs text-muted-foreground mt-1">Pre-packaged essentials assembled for instant delivery. Save 10% on bundled packs!</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Kit 1: Freshers Starter Kit */}
            <div className="glass-panel border border-border p-6 sm:p-8 rounded-3xl flex flex-col justify-between hover:border-indigo-500/20 transition-all shadow-md group relative overflow-hidden">
              <div className="absolute top-0 right-0 bg-indigo-500 text-white font-extrabold text-[10px] tracking-wider uppercase px-4 py-1.5 rounded-bl-2xl">
                Best Seller
              </div>

              <div>
                <h3 className="text-xl font-extrabold text-foreground group-hover:text-indigo-500 transition-colors">Freshers Comfort Bundle</h3>
                <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                  The ultimate collection to sleep comfortably and stay groomed. Contains standard mattress sizing, luxurious sheet set, absorption towel, laundry ventilation mesh bag, and Dopp kit organizers.
                </p>

                <div className="mt-6 space-y-3">
                  <div className="flex items-center gap-3 text-xs text-foreground">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>Sleepwell Memory Foam Mattress (6x3 ft)</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-foreground">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>Bombay Dyeing Single Satin Sheets Set</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-foreground">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>Canvas Water-Resistant Dopp Kit Toiletries Bag</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-foreground">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>Premium Microfiber Towel Set (2-Piece)</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-foreground">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>Heavy-Duty Mesh Laundry Bag with Drawstring</span>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-border flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-muted-foreground uppercase tracking-widest line-through">₹5,895 Total Value</span>
                  <div className="flex items-baseline gap-1.5 mt-0.5">
                    <span className="text-2xl font-black text-foreground">₹5,299</span>
                    <span className="text-xs text-indigo-500 font-bold bg-indigo-500/10 px-2 py-0.5 rounded-full border border-indigo-500/10">Save 10%</span>
                  </div>
                </div>
                
                <button
                  onClick={() => handleAddStarterKit("Freshers Comfort Bundle", [
                    { variationId: "var-ortho-mattress", quantity: 1 },
                    { variationId: "var-satin-sheets", quantity: 1 },
                    { variationId: "var-dopp-kit", quantity: 1 },
                    { variationId: "var-microfiber-towel", quantity: 1 },
                    { variationId: "var-tide-laundry-bag", quantity: 1 },
                  ])}
                  className="py-3 px-5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-md hover:shadow-indigo-500/20 active:scale-95 transition-all cursor-pointer flex items-center gap-2"
                >
                  <ShoppingCart className="w-3.5 h-3.5" /> Buy Starter Kit
                </button>
              </div>
            </div>

            {/* Kit 2: Study Pro Setup Kit */}
            <div className="glass-panel border border-border p-6 sm:p-8 rounded-3xl flex flex-col justify-between hover:border-purple-500/20 transition-all shadow-md group relative overflow-hidden">
              <div className="absolute top-0 right-0 bg-purple-500 text-white font-extrabold text-[10px] tracking-wider uppercase px-4 py-1.5 rounded-bl-2xl">
                Late Night Pick
              </div>

              <div>
                <h3 className="text-xl font-extrabold text-foreground group-hover:text-purple-500 transition-colors">Dorm Desk & Tech Bundle</h3>
                <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                  Optimize your space for academic excellence and block out roommates. Contains dimmable USB desk lamp, outlet power protectors, Sony active noise cancelling headphones, and premium drafting notebooks.
                </p>

                <div className="mt-6 space-y-3">
                  <div className="flex items-center gap-3 text-xs text-foreground">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>Lumens Dimmable LED Desk Lamp (with USB charging)</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-foreground">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>Sony WH-1000XM4 Active Noise Canceling Headphones</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-foreground">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>Belkin 4-Outlet Surge Protector (2-meter cord)</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-foreground">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>Moleskine Classic Hardcover Notebooks (3-Pack)</span>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-border flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-muted-foreground uppercase tracking-widest line-through">₹21,896 Total Value</span>
                  <div className="flex items-baseline gap-1.5 mt-0.5">
                    <span className="text-2xl font-black text-foreground">₹19,699</span>
                    <span className="text-xs text-purple-500 font-bold bg-purple-500/10 px-2 py-0.5 rounded-full border border-purple-500/10">Save 10%</span>
                  </div>
                </div>
                
                <button
                  onClick={() => handleAddStarterKit("Dorm Desk & Tech Bundle", [
                    { variationId: "var-led-lamp-black", quantity: 1 },
                    { variationId: "var-sony-headphones-black", quantity: 1 },
                    { variationId: "var-belkin-extension", quantity: 1 },
                    { variationId: "var-moleskine-notebooks", quantity: 1 },
                  ])}
                  className="py-3 px-5 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded-xl shadow-md hover:shadow-purple-500/20 active:scale-95 transition-all cursor-pointer flex items-center gap-2"
                >
                  <ShoppingCart className="w-3.5 h-3.5" /> Buy Tech Kit
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Room Builder Teaser Callout */}
        <section 
          id="room-builder-teaser"
          className={`py-16 border-t border-border bg-gradient-to-tr from-indigo-950/20 via-background to-background transition-all duration-700 reveal-hidden ${
            visibleSections["room-builder-teaser"] ? "reveal-visible" : ""
          }`}
        >
          <div className="max-w-5xl mx-auto px-4 text-center">
            <div className="inline-flex items-center gap-2 bg-indigo-500/10 text-indigo-400 font-extrabold text-[10px] uppercase tracking-wider px-3.5 py-1.5 rounded-full border border-indigo-500/15 mb-6">
              <Layers className="w-3.5 h-3.5 text-indigo-500 animate-bounce" /> Interactive Layout Tool
            </div>
            
            <h2 className="text-3xl sm:text-4xl font-black text-foreground tracking-tight leading-tight">
              Visualize Your Dorm Before You Order
            </h2>
            
            <p className="text-xs sm:text-sm text-muted-foreground max-w-xl mx-auto mt-4 leading-relaxed">
              Use our interactive isometric Hostel Room Builder to design your college dorm setup. Select mattresses, desks, electronics, and accessories, watch them drop into place, and add the configuration to your cart instantly.
            </p>
            
            <button
              onClick={() => setIsBuilderOpen(true)}
              className="mt-8 px-6 py-3.5 bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-600 text-white font-extrabold text-xs tracking-wider uppercase rounded-2xl shadow-xl hover:shadow-indigo-500/20 transition-all transform hover:-translate-y-0.5 active:scale-95 cursor-pointer"
            >
              Open 3D Hostel Room Builder
            </button>
          </div>
        </section>

        {/* Benefits Section */}
        <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full border-t border-border">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center font-bold">
                <Check className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-base text-foreground">Verified Student Sellers</h3>
                <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                  Every merchant profile is manually reviewed and activated by admin operators to prevent fraud or listings of bad items.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0 w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center font-bold">
                <Check className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-base text-foreground">Flexible Return Policies</h3>
                <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                  Support for cancellation and returns configs on every product. Complete variations editor supporting customizable specification tables.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0 w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center font-bold">
                <Check className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-base text-foreground">Campus Delivery Points</h3>
                <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                  Optimized for student addresses (home, office, or direct hostel delivery points). Easy management filters mapping brands, price ranges, and catalog fields.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="mt-auto border-t border-border bg-card/60 backdrop-blur-md py-8 text-center text-xs text-muted-foreground">
          <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p>© {new Date().getFullYear()} HostelKart E-Commerce. All rights reserved.</p>
            <div className="flex gap-4">
              <Link href="/auth/login" className="hover:text-foreground">Staff Login</Link>
              <span>•</span>
              <a href="#" className="hover:text-foreground">Terms of Service</a>
              <span>•</span>
              <a href="#" className="hover:text-foreground">Privacy Policy</a>
            </div>
          </div>
        </footer>

      </div>

      {/* QUICK VIEW INSPECTOR DIALOG MODAL */}
      {quickViewProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 select-none">
          <div 
            onClick={() => setQuickViewProduct(null)}
            className="absolute inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
          />
          
          <div className="relative bg-background border border-border w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl p-6 sm:p-8 animate-scale-in">
            <button
              onClick={() => setQuickViewProduct(null)}
              className="absolute top-4 right-4 p-1.5 hover:bg-black/5 dark:hover:bg-white/5 rounded-full text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
              {/* Product Preview Image */}
              <div className="aspect-square bg-zinc-200/20 dark:bg-zinc-800/10 rounded-2xl flex items-center justify-center p-4 border border-border">
                <img 
                  src={quickViewProduct.variations?.[0]?.primaryImage || quickViewProduct.image} 
                  className="max-h-full max-w-full object-contain"
                />
              </div>

              {/* Product brief info */}
              <div className="flex flex-col justify-between text-left">
                <div>
                  <span className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest">{quickViewProduct.brand}</span>
                  <h3 className="text-xl font-black text-foreground mt-2">{quickViewProduct.name}</h3>
                  <p className="text-xs text-muted-foreground mt-3 leading-relaxed">{quickViewProduct.description}</p>

                  <div className="mt-4 pt-4 border-t border-border/40">
                    <span className="text-[10px] text-muted-foreground uppercase tracking-widest">Included Features</span>
                    <ul className="mt-2 space-y-1.5">
                      <li className="text-[11px] text-foreground flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-emerald-500" /> Vetted quality guarantee
                      </li>
                      <li className="text-[11px] text-foreground flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-emerald-500" /> Deliver direct to room slot
                      </li>
                    </ul>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-border flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className="text-[9px] uppercase tracking-wider text-muted-foreground">Retail Price</span>
                    <span className="text-xl font-black text-foreground">
                      ₹{(quickViewProduct.variations?.[0]?.price || quickViewProduct.minPrice).toLocaleString("en-IN")}
                    </span>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        const varId = quickViewProduct.variations?.[0]?.id;
                        if (varId) {
                          addToCart(varId, 1);
                          showToast("Added to Cart Drawer!", "success");
                          setQuickViewProduct(null);
                        } else {
                          router.push(`/customer/products/${quickViewProduct.id}`);
                        }
                      }}
                      className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-md transition-all active:scale-95 cursor-pointer flex items-center gap-1.5"
                    >
                      <ShoppingCart className="w-3.5 h-3.5" /> Add to Cart
                    </button>
                    <button
                      onClick={() => {
                        router.push(`/customer/products/${quickViewProduct.id}`);
                        setQuickViewProduct(null);
                      }}
                      className="px-3 py-2.5 border border-border hover:bg-black/5 dark:hover:bg-white/5 rounded-xl font-bold text-xs text-muted-foreground hover:text-foreground transition-all cursor-pointer"
                    >
                      View Details
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3D ISOMETRIC HOSTEL ROOM BUILDER MODAL */}
      {isBuilderOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8 select-none">
          <div 
            onClick={() => setIsBuilderOpen(false)}
            className="absolute inset-0 bg-black/75 backdrop-blur-sm transition-opacity"
          />

          <div className="relative bg-background border border-border w-full max-w-4xl h-[90vh] md:h-[650px] rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row animate-scale-in">
            {/* Close button */}
            <button
              onClick={() => setIsBuilderOpen(false)}
              className="absolute top-4 right-4 z-20 p-2 hover:bg-black/5 dark:hover:bg-white/5 rounded-full text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
            >
              <X className="w-4.5 h-4.5" />
            </button>

            {/* Left Controls Drawer */}
            <div className="w-full md:w-[320px] bg-card border-b md:border-b-0 md:border-r border-border p-6 flex flex-col justify-between text-left overflow-y-auto">
              <div>
                <span className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest flex items-center gap-1">
                  <Layers className="w-3.5 h-3.5" /> Isometric Planner
                </span>
                <h3 className="text-xl font-black text-foreground mt-1">Room Setup Builder</h3>
                <p className="text-[10px] text-muted-foreground mt-2 leading-relaxed">
                  Toggle items on or off to preview how they fit in your hostel room setup. Bundle 3 or more items to unlock a **10% discount**!
                </p>

                {/* Items selection */}
                <div className="mt-6 space-y-2">
                  {roomBuilderItemsList.map((item) => {
                    const isChecked = roomBuilderItems[item.key as keyof typeof roomBuilderItems];
                    return (
                      <button
                        key={item.key}
                        onClick={() => {
                          setRoomBuilderItems(prev => ({
                            ...prev,
                            [item.key]: !isChecked
                          }));
                        }}
                        className={`w-full p-2.5 rounded-xl border flex items-center justify-between text-xs font-semibold cursor-pointer transition-all ${
                          isChecked 
                            ? "bg-indigo-500/10 border-indigo-500/30 text-foreground" 
                            : "bg-transparent border-border hover:border-indigo-500/20 text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <div className={`w-3.5 h-3.5 rounded border flex items-center justify-center shrink-0 transition-colors ${
                            isChecked ? "bg-indigo-600 border-indigo-600 text-white" : "border-muted-foreground/50"
                          }`}>
                            {isChecked && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                          </div>
                          <span>{item.label}</span>
                        </div>
                        <span className="font-extrabold text-foreground">₹{item.price}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Total calculations & checkout */}
              <div className="mt-6 pt-4 border-t border-border space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Selected:</span>
                  <span className="font-bold text-foreground">{selectedBuilderItems.length} Items</span>
                </div>
                {bundleDiscountActive && (
                  <div className="flex items-center justify-between text-xs text-indigo-500 font-semibold bg-indigo-500/5 px-2.5 py-1 rounded-lg border border-indigo-500/10">
                    <span>Bundle Discount:</span>
                    <span>-10% Active</span>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground font-bold uppercase">Estimated Total</span>
                  <div className="flex flex-col items-end">
                    {bundleDiscountActive && (
                      <span className="text-[10px] text-muted-foreground line-through">₹{rawTotal.toLocaleString("en-IN")}</span>
                    )}
                    <span className="text-lg font-black text-foreground">₹{finalTotal.toLocaleString("en-IN")}</span>
                  </div>
                </div>

                <button
                  onClick={handleAddRoomBuilderToCart}
                  disabled={selectedBuilderItems.length === 0}
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:hover:bg-indigo-600 text-white text-xs font-bold uppercase tracking-wider rounded-xl shadow-md transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-1.5 mt-2"
                >
                  <ShoppingCart className="w-3.5 h-3.5" /> Add Setup to Cart
                </button>
              </div>
            </div>

            {/* Right isometric Canvas */}
            <div className="flex-1 bg-zinc-100 dark:bg-zinc-950 relative overflow-hidden flex items-center justify-center p-6">
              
              {/* Room Isometric Grid Container */}
              <div className="relative w-full max-w-[420px] aspect-[4/3] flex items-center justify-center">
                
                {/* 1. Base Room Layer (Isometric floor and walls) */}
                <div className="absolute inset-0 flex items-center justify-center">
                  
                  {/* Floor tile (Isometric Diamond) */}
                  <div 
                    className="absolute w-[360px] h-[180px] bg-zinc-200 dark:bg-zinc-800/80 rounded-[50%] transform rotateX(60deg) rotateZ(45deg) shadow-2xl border border-zinc-300 dark:border-zinc-700"
                    style={{
                      transform: "scaleY(0.5) rotate(45deg)",
                      borderRadius: "16px"
                    }}
                  />
                  
                  {/* Left Isometric Wall */}
                  <div 
                    className="absolute w-[180px] h-[120px] bg-zinc-300/80 dark:bg-zinc-900/90 border-r border-zinc-400 dark:border-zinc-800"
                    style={{
                      transform: "skewY(-26.5deg) translate(-90px, -60px)",
                      clipPath: "polygon(0 0, 100% 25%, 100% 100%, 0 75%)"
                    }}
                  />
                  
                  {/* Right Isometric Wall */}
                  <div 
                    className="absolute w-[180px] h-[120px] bg-zinc-300/60 dark:bg-zinc-900/60"
                    style={{
                      transform: "skewY(26.5deg) translate(90px, -60px)",
                      clipPath: "polygon(0 25%, 100% 0, 100% 75%, 0 100%)"
                    }}
                  />

                  {/* Windows/Baseboards in the room walls */}
                  <div 
                    className="absolute w-20 h-16 border-2 border-indigo-500/20 bg-indigo-500/5 rounded"
                    style={{
                      transform: "skewY(-26.5deg) translate(-100px, -70px)"
                    }}
                  />
                  <div 
                    className="absolute w-12 h-20 bg-zinc-700/10"
                    style={{
                      transform: "skewY(26.5deg) translate(120px, -65px)"
                    }}
                  />
                </div>

                {/* 2. Static furniture layers (Bed cot, desk, chair) */}
                <div className="absolute inset-0 pointer-events-none">
                  {/* Static Bed frame */}
                  <div 
                    className="absolute w-44 h-24 border-2 border-zinc-400 dark:border-zinc-600 bg-zinc-400/20 rounded-md"
                    style={{
                      transform: "translate(-90px, 30px) skewY(-26.5deg)"
                    }}
                  />
                  {/* Static Desk table */}
                  <div 
                    className="absolute w-28 h-20 border-2 border-zinc-400 dark:border-zinc-600 bg-zinc-400/25 rounded-md"
                    style={{
                      transform: "translate(90px, -10px) skewY(26.5deg)"
                    }}
                  />
                </div>

                {/* 3. Interactive items overlaid dynamically */}
                
                {/* MATTRESS (Drops onto bed) */}
                {roomBuilderItems.mattress && (
                  <div 
                    className="absolute w-44 h-22 transition-all duration-500 animate-scale-in"
                    style={{
                      transform: "translate(-90px, 12px) skewY(-26.5deg)",
                      filter: "drop-shadow(0 10px 15px rgba(0,0,0,0.35))"
                    }}
                  >
                    <img 
                      src="/images/products/sleepwell_mattress.png" 
                      className="w-full h-full object-cover rounded-md"
                    />
                  </div>
                )}

                {/* LED LAMP (Sits on the desk) */}
                {roomBuilderItems.lamp && (
                  <div 
                    className="absolute w-12 h-20 transition-all duration-500 animate-scale-in flex flex-col items-center justify-end"
                    style={{
                      transform: "translate(95px, -45px)",
                      filter: "drop-shadow(0 4px 8px rgba(0,0,0,0.25))"
                    }}
                  >
                    {/* Simulated light cone beam if active */}
                    <div className="absolute top-[10px] w-24 h-24 bg-yellow-400/10 blur-md rounded-full pointer-events-none transform -translate-y-5 animate-pulse" />
                    <img 
                      src="/images/products/dimmable_led_lamp.png" 
                      className="w-full h-full object-contain"
                    />
                  </div>
                )}

                {/* WATER BOTTLE (Sits on the desk) */}
                {roomBuilderItems.bottle && (
                  <div 
                    className="absolute w-6 h-14 transition-all duration-500 animate-scale-in"
                    style={{
                      transform: "translate(60px, -20px)",
                      filter: "drop-shadow(0 3px 5px rgba(0,0,0,0.2))"
                    }}
                  >
                    <img 
                      src="/images/products/milton_water_bottle.png" 
                      className="w-full h-full object-contain"
                    />
                  </div>
                )}

                {/* BACKPACK (Leans against the desk) */}
                {roomBuilderItems.backpack && (
                  <div 
                    className="absolute w-14 h-20 transition-all duration-500 animate-scale-in"
                    style={{
                      transform: "translate(115px, 35px)",
                      filter: "drop-shadow(0 6px 12px rgba(0,0,0,0.3))"
                    }}
                  >
                    <img 
                      src="/images/products/wildcraft_backpack.png" 
                      className="w-full h-full object-contain"
                    />
                  </div>
                )}

                {/* SONY HEADPHONES (Rests on the mattress/bed corner) */}
                {roomBuilderItems.headphones && (
                  <div 
                    className="absolute w-12 h-12 transition-all duration-500 animate-scale-in"
                    style={{
                      transform: "translate(-30px, 35px)",
                      filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.25))"
                    }}
                  >
                    <img 
                      src="/images/products/sony_headphones.png" 
                      className="w-full h-full object-contain"
                    />
                  </div>
                )}

                {/* BELKIN SURGE EXTENSION (Sits on the floor) */}
                {roomBuilderItems.surge && (
                  <div 
                    className="absolute w-16 h-8 transition-all duration-500 animate-scale-in"
                    style={{
                      transform: "translate(20px, 70px) rotate(-15deg)",
                      filter: "drop-shadow(0 3px 5px rgba(0,0,0,0.15))"
                    }}
                  >
                    <img 
                      src="/images/products/belkin_surge_protector.png" 
                      className="w-full h-full object-contain"
                    />
                  </div>
                )}

              </div>
              
              {/* Reset layout button */}
              <button
                onClick={() => setRoomBuilderItems({
                  mattress: false,
                  lamp: false,
                  headphones: false,
                  bottle: false,
                  backpack: false,
                  surge: false,
                })}
                className="absolute bottom-4 right-4 bg-white/80 dark:bg-zinc-800/80 hover:bg-white dark:hover:bg-zinc-700 px-3 py-1.5 rounded-full border border-border text-[10px] font-bold shadow-sm cursor-pointer transition-all"
              >
                Clear Room
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
