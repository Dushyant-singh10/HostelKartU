"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { api, ProductVariation } from "@/lib/api";
import { useApp } from "@/lib/context";
import Header from "@/components/Header";
import { ArrowLeft, Check, AlertCircle, HelpCircle, Package, ArrowRight, Grid, RotateCw, ZoomIn, ZoomOut, Maximize2, Move, Sparkles, RefreshCw, X, Layers } from "lucide-react";

interface ProductDetails {
  id: string;
  name: string;
  brand: string;
  categoryId: string;
  categoryName?: string;
  description: string;
  isCancellable: boolean;
  isReturnable: boolean;
  variations: ProductVariation[];
}

export default function ProductDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const productId = resolvedParams.id;

  const { addToCart, showToast } = useApp();

  const [product, setProduct] = useState<ProductDetails | null>(null);
  const [similarProducts, setSimilarProducts] = useState<any[]>([]);
  const [selectedVariation, setSelectedVariation] = useState<ProductVariation | null>(null);
  const [activeImage, setActiveImage] = useState<string>("");
  const [loading, setLoading] = useState(true);

  // Interactive Zoom States (Lens Zoom on Hover)
  const [zoomPos, setZoomPos] = useState({ x: 50, y: 50 });
  const [isHovered, setIsHovered] = useState(false);

  // 360 Spin States
  const [is360Active, setIs360Active] = useState(false);
  const [spinIndex, setSpinIndex] = useState(0);
  const [isSpinDragging, setIsSpinDragging] = useState(false);
  const [spinDragStartX, setSpinDragStartX] = useState(0);
  const [spinDragStartFrame, setSpinDragStartFrame] = useState(0);

  // 3D Tilt Inspect States
  const [is3DTiltActive, setIs3DTiltActive] = useState(false);
  const [tiltVal, setTiltVal] = useState({ rotateX: 0, rotateY: 0 });
  const [isTiltHovered, setIsTiltHovered] = useState(false);
  const [lightPos, setLightPos] = useState({ x: 50, y: 50 });

  // Lightbox Modal States (Zoom & Pan)
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [lightboxScale, setLightboxScale] = useState(1);
  const [lightboxPan, setLightboxPan] = useState({ x: 0, y: 0 });
  const [isLightboxDragging, setIsLightboxDragging] = useState(false);
  const [lightboxDragStart, setLightboxDragStart] = useState({ x: 0, y: 0 });

  // Exploded View States
  const [isExplodedOpen, setIsExplodedOpen] = useState(false);
  const [explodeLevel, setExplodeLevel] = useState(0); // 0 to 100
  const [selectedPart, setSelectedPart] = useState<string | null>(null);

  // Reset interactive modes on variation change
  useEffect(() => {
    setIs360Active(false);
    setIs3DTiltActive(false);
    setSpinIndex(0);
    resetLightbox();
  }, [selectedVariation]);

  const resetLightbox = () => {
    setLightboxScale(1);
    setLightboxPan({ x: 0, y: 0 });
  };

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        // Fetch details: GET /customer/products/{id}
        const data = await api.get(`/customer/products/${productId}`);
        setProduct(data);
        
        // Select first variation as active by default
        if (data.variations && data.variations.length > 0) {
          const firstActive = data.variations.find((v: any) => v.isActive) || data.variations[0];
          setSelectedVariation(firstActive);
          setActiveImage(firstActive.primaryImage || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&q=80");
        }

        // Fetch similar products
        const similar = await api.get(`/customer/products/${productId}/similar`);
        setSimilarProducts(similar || []);
      } catch (err) {
        console.error("Failed to load product details", err);
        showToast("Error loading product details", "error");
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [productId]);

  const handleSelectVariation = (v: ProductVariation) => {
    setSelectedVariation(v);
    if (v.primaryImage) {
      setActiveImage(v.primaryImage);
    }
  };

  // Zoom lens coords tracking
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setZoomPos({ x, y });
  };

  // 3D Tilt coords tracking
  const handleTiltMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - left) / width - 0.5; // -0.5 to 0.5
    const y = (e.clientY - top) / height - 0.5; // -0.5 to 0.5
    setTiltVal({ rotateX: -y * 30, rotateY: x * 30 });
    setLightPos({ x: (x + 0.5) * 100, y: (y + 0.5) * 100 });
  };

  // 360 Spin Drag Handlers
  const spinImages = selectedVariation
    ? [selectedVariation.primaryImage, ...(selectedVariation.secondaryImages || [])].filter(Boolean) as string[]
    : [];

  const handleSpinMouseDown = (e: React.MouseEvent) => {
    if (spinImages.length <= 1) return;
    setIsSpinDragging(true);
    setSpinDragStartX(e.clientX);
    setSpinDragStartFrame(spinIndex);
  };

  const handleSpinMouseMove = (e: React.MouseEvent) => {
    if (!isSpinDragging || spinImages.length <= 1) return;
    const deltaX = e.clientX - spinDragStartX;
    const frameShift = Math.floor(deltaX / 15);
    if (frameShift !== 0) {
      let nextIndex = (spinDragStartFrame - frameShift) % spinImages.length;
      if (nextIndex < 0) nextIndex += spinImages.length;
      setSpinIndex(nextIndex);
    }
  };

  const handleSpinMouseUp = () => {
    setIsSpinDragging(false);
  };

  const handleSpinTouchStart = (e: React.TouchEvent) => {
    if (spinImages.length <= 1) return;
    setIsSpinDragging(true);
    setSpinDragStartX(e.touches[0].clientX);
    setSpinDragStartFrame(spinIndex);
  };

  const handleSpinTouchMove = (e: React.TouchEvent) => {
    if (!isSpinDragging || spinImages.length <= 1) return;
    const deltaX = e.touches[0].clientX - spinDragStartX;
    const frameShift = Math.floor(deltaX / 12);
    if (frameShift !== 0) {
      let nextIndex = (spinDragStartFrame - frameShift) % spinImages.length;
      if (nextIndex < 0) nextIndex += spinImages.length;
      setSpinIndex(nextIndex);
    }
  };

  // Lightbox Modal Zoom & Pan handlers
  const handleLightboxWheel = (e: React.WheelEvent) => {
    const zoomDelta = e.deltaY < 0 ? 0.2 : -0.2;
    setLightboxScale(prev => Math.min(Math.max(prev + zoomDelta, 1), 5));
  };

  const handleLightboxMouseDown = (e: React.MouseEvent) => {
    if (lightboxScale <= 1) return;
    setIsLightboxDragging(true);
    setLightboxDragStart({ x: e.clientX - lightboxPan.x, y: e.clientY - lightboxPan.y });
  };

  const handleLightboxMouseMove = (e: React.MouseEvent) => {
    if (!isLightboxDragging) return;
    setLightboxPan({
      x: e.clientX - lightboxDragStart.x,
      y: e.clientY - lightboxDragStart.y,
    });
  };

  const handleLightboxMouseUp = () => {
    setIsLightboxDragging(false);
  };

  const zoomIn = () => setLightboxScale(prev => Math.min(prev + 0.5, 5));
  const zoomOut = () => {
    setLightboxScale(prev => {
      const next = Math.max(prev - 0.5, 1);
      if (next === 1) setLightboxPan({ x: 0, y: 0 });
      return next;
    });
  };

  if (loading) {
    return (
      <>
        <Header />
        <div className="max-w-7xl mx-auto px-4 py-20 text-center animate-pulse">
          <div className="h-96 bg-card border border-border rounded-2xl mb-8" />
        </div>
      </>
    );
  }

  if (!product) {
    return (
      <>
        <Header />
        <div className="max-w-7xl mx-auto px-4 py-20 text-center">
          <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-4" />
          <h3 className="text-lg font-bold">Product Not Found</h3>
          <p className="text-xs text-muted-foreground mt-1 mb-6">The requested product ID does not exist or has been removed.</p>
          <Link href="/customer/products" className="text-xs font-semibold text-primary underline">
            Back to Catalog
          </Link>
        </div>
      </>
    );
  }

  return (
    <>
      <Header />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full animate-fade-in">
        {/* Back Link */}
        <Link
          href="/customer/products"
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Products Catalog
        </Link>

        {/* Product Details Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-start mb-16">
          {/* Gallery area */}
          <div className="space-y-4">
            {/* Mode selection buttons */}
            <div className="flex gap-2 justify-center sm:justify-start">
              <button
                onClick={() => {
                  setIs360Active(false);
                  setIs3DTiltActive(false);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                  !is360Active && !is3DTiltActive
                    ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                    : "bg-black/5 dark:bg-white/5 text-muted-foreground border-border hover:text-foreground"
                }`}
              >
                2D Image
              </button>

              {/* 360 Spin mode button (available if variation has >1 images) */}
              {selectedVariation &&
                selectedVariation.secondaryImages &&
                selectedVariation.secondaryImages.length > 0 && (
                  <button
                    onClick={() => {
                      setIs360Active(true);
                      setIs3DTiltActive(false);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                      is360Active
                        ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                        : "bg-black/5 dark:bg-white/5 text-muted-foreground border-border hover:text-foreground"
                    }`}
                  >
                    <RotateCw className="w-3.5 h-3.5" /> 360° Spin
                  </button>
                )}

              {/* 3D Tilt mode button (always available, great for inspect) */}
              <button
                onClick={() => {
                  setIs360Active(false);
                  setIs3DTiltActive(true);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                  is3DTiltActive
                    ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                    : "bg-black/5 dark:bg-white/5 text-muted-foreground border-border hover:text-foreground"
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" /> 3D Tilt Inspect
              </button>

              {/* Exploded View Mode trigger button (for compatible items) */}
              {(productId === "prod-wildcraft-backpack" || productId === "prod-led-lamp" || productId === "prod-milton-bottle") && (
                <button
                  onClick={() => setIsExplodedOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-indigo-500/10 bg-indigo-500/5 text-indigo-500 dark:text-indigo-400 hover:bg-indigo-500/10 transition-all cursor-pointer"
                >
                  <Layers className="w-3.5 h-3.5 animate-pulse" /> Exploded View
                </button>
              )}
            </div>

            {/* Main Visual Frame */}
            <div className="relative aspect-square w-full overflow-hidden bg-zinc-100 dark:bg-zinc-800 border border-border rounded-2xl shadow-inner select-none">
              {!is360Active && !is3DTiltActive && (
                /* Standard 2D mode with Hover Magnifier */
                <div
                  onMouseEnter={() => setIsHovered(true)}
                  onMouseLeave={() => setIsHovered(false)}
                  onMouseMove={handleMouseMove}
                  onClick={() => setIsLightboxOpen(true)}
                  className="w-full h-full relative cursor-zoom-in overflow-hidden"
                >
                  <img
                    src={activeImage}
                    alt={product.name}
                    style={{
                      transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
                      transform: isHovered ? "scale(2.2)" : "scale(1)",
                    }}
                    className="h-full w-full object-cover object-center transition-transform duration-100 ease-out"
                  />
                  {/* Subtle info pill */}
                  <div className="absolute bottom-3 left-3 bg-black/60 backdrop-blur-md text-white text-[9px] font-bold uppercase tracking-wider px-2 py-1 rounded-lg pointer-events-none flex items-center gap-1 shadow-sm">
                    <Maximize2 className="w-2.5 h-2.5" /> Hover to Zoom / Click to Expand
                  </div>
                </div>
              )}

              {is3DTiltActive && (
                /* 3D Tilt inspect mode */
                <div
                  onMouseEnter={() => setIsTiltHovered(true)}
                  onMouseLeave={() => {
                    setIsTiltHovered(false);
                    setTiltVal({ rotateX: 0, rotateY: 0 });
                  }}
                  onMouseMove={handleTiltMouseMove}
                  className="w-full h-full relative cursor-grab active:cursor-grabbing flex items-center justify-center overflow-hidden p-6"
                >
                  <div
                    style={{
                      transform: `perspective(1000px) rotateX(${tiltVal.rotateX}deg) rotateY(${tiltVal.rotateY}deg)`,
                      transition: isTiltHovered ? "none" : "all 0.5s ease",
                    }}
                    className="w-full h-full relative rounded-xl overflow-hidden shadow-xl"
                  >
                    <img
                      src={activeImage}
                      alt={product.name}
                      className="w-full h-full object-cover pointer-events-none"
                    />
                    {/* Glossy light source highlight */}
                    <div
                      style={{
                        background: `radial-gradient(circle at ${lightPos.x}% ${lightPos.y}%, rgba(255,255,255,0.4) 0%, rgba(255,255,255,0) 60%)`,
                        mixBlendMode: "overlay",
                      }}
                      className="absolute inset-0 pointer-events-none"
                    />
                  </div>
                  {/* 3D control pill */}
                  <div className="absolute bottom-3 left-3 bg-indigo-600/90 backdrop-blur-md text-white text-[9px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-lg pointer-events-none flex items-center gap-1 shadow-sm">
                    <Move className="w-2.5 h-2.5 animate-bounce" /> Move Mouse to Inspect in 3D
                  </div>
                </div>
              )}

              {is360Active && (
                /* 360 Spin viewer */
                <div
                  onMouseDown={handleSpinMouseDown}
                  onMouseMove={handleSpinMouseMove}
                  onMouseUp={handleSpinMouseUp}
                  onMouseLeave={handleSpinMouseUp}
                  onTouchStart={handleSpinTouchStart}
                  onTouchMove={handleSpinTouchMove}
                  onTouchEnd={handleSpinMouseUp}
                  className="w-full h-full relative cursor-grab active:cursor-grabbing flex items-center justify-center overflow-hidden bg-zinc-50 dark:bg-zinc-900"
                >
                  {spinImages.map((img, i) => (
                    <img
                      key={img}
                      src={img}
                      alt={`${product.name} spin frame ${i}`}
                      className={`absolute w-full h-full object-cover transition-opacity duration-75 pointer-events-none ${
                        i === spinIndex ? "opacity-100 z-10" : "opacity-0 z-0"
                      }`}
                    />
                  ))}
                  {/* 360 control overlay */}
                  <div className="absolute bottom-3 left-3 bg-purple-600/90 backdrop-blur-md text-white text-[9px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-lg pointer-events-none flex items-center gap-1 shadow-sm">
                    <RefreshCw className="w-2.5 h-2.5 animate-spin" /> Drag Left/Right to Spin
                  </div>
                </div>
              )}
            </div>

            {/* Slider bar for 360 mode */}
            {is360Active && (
              <div className="p-3 bg-black/5 dark:bg-white/5 border border-border rounded-xl flex items-center gap-3">
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider shrink-0">
                  Spin Rotation
                </span>
                <input
                  type="range"
                  min="0"
                  max={spinImages.length - 1}
                  value={spinIndex}
                  onChange={(e) => setSpinIndex(Number(e.target.value))}
                  className="flex-1 accent-indigo-500 h-1.5 bg-border rounded-lg cursor-pointer"
                />
                <span className="text-[10px] font-mono font-bold text-foreground">
                  {Math.round((spinIndex / (spinImages.length - 1)) * 360)}°
                </span>
              </div>
            )}

            {/* Gallery Thumbnails (only display in Standard 2D or 3D inspect, not 360 view) */}
            {!is360Active && selectedVariation && selectedVariation.secondaryImages && selectedVariation.secondaryImages.length > 0 && (
              <div className="flex gap-2.5 overflow-x-auto pb-1">
                <button
                  onClick={() => setActiveImage(selectedVariation.primaryImage || "")}
                  className={`w-16 h-16 rounded-lg overflow-hidden border-2 bg-card transition-all cursor-pointer shrink-0 ${
                    activeImage === selectedVariation.primaryImage ? "border-primary scale-[1.03]" : "border-border hover:border-foreground/50"
                  }`}
                >
                  <img src={selectedVariation.primaryImage} className="w-full h-full object-cover" />
                </button>
                {selectedVariation.secondaryImages.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImage(img)}
                    className={`w-16 h-16 rounded-lg overflow-hidden border-2 bg-card transition-all cursor-pointer shrink-0 ${
                      activeImage === img ? "border-primary scale-[1.03]" : "border-border hover:border-foreground/50"
                    }`}
                  >
                    <img src={img} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details Area */}
          <div className="space-y-6">
            <div>
              <span className="text-xs uppercase font-bold tracking-wider text-indigo-500">{product.brand}</span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground mt-1 leading-tight">{product.name}</h1>
              {product.categoryName && (
                <span className="inline-block mt-2 text-[10px] font-bold tracking-wider uppercase bg-black/5 dark:bg-white/5 border border-border text-muted-foreground px-2 py-0.5 rounded">
                  {product.categoryName}
                </span>
              )}
            </div>

            {/* Price */}
            <div className="py-4 border-y border-border flex items-baseline gap-3">
              <span className="text-3xl font-extrabold text-foreground">
                ₹{selectedVariation ? selectedVariation.price.toLocaleString("en-IN") : "---"}
              </span>
              {selectedVariation && (
                <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                  selectedVariation.quantityAvailable > 0
                    ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                    : "bg-rose-500/10 text-rose-500 border border-rose-500/20"
                }`}>
                  {selectedVariation.quantityAvailable > 0 ? `${selectedVariation.quantityAvailable} In Stock` : "Out of Stock"}
                </span>
              )}
            </div>

            {/* Variation Swapper */}
            {product.variations.length > 0 && (
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">Available Variations</h4>
                <div className="flex flex-col gap-2">
                  {product.variations.map((v) => {
                    const isSelected = selectedVariation?.id === v.id;
                    const specStr = Object.entries(v.metadata)
                      .map(([k, val]) => `${k}: ${val}`)
                      .join(" / ");
                    return (
                      <button
                        key={v.id}
                        onClick={() => handleSelectVariation(v)}
                        className={`flex items-center justify-between p-3 rounded-xl border text-left transition-all ${
                          isSelected
                            ? "border-primary bg-primary/5 text-primary shadow-sm"
                            : "border-border hover:border-foreground/50 hover:bg-black/5 dark:hover:bg-white/5 text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <img src={v.primaryImage} className="w-8 h-8 rounded object-cover" />
                          <span className="text-xs font-semibold">{specStr || "Default Variation"}</span>
                        </div>
                        <span className="text-xs font-bold">₹{v.price.toLocaleString("en-IN")}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Description */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">Description</h4>
              <p className="text-sm text-muted-foreground leading-relaxed">{product.description}</p>
            </div>

            {/* Specification Attributes */}
            {selectedVariation && Object.keys(selectedVariation.metadata).length > 0 && (
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">Specifications</h4>
                <div className="border border-border rounded-xl overflow-hidden shadow-sm">
                  <table className="min-w-full divide-y divide-border text-xs">
                    <tbody className="divide-y divide-border bg-card">
                      {Object.entries(selectedVariation.metadata).map(([key, val]) => (
                        <tr key={key}>
                          <td className="px-4 py-2.5 font-semibold text-muted-foreground bg-black/5 dark:bg-white/5 w-1/3 border-r border-border">
                            {key}
                          </td>
                          <td className="px-4 py-2.5 text-foreground">{val}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Policies flags */}
            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border">
              <div className="flex items-center gap-2 text-xs font-medium">
                <span className={`w-5 h-5 rounded-full flex items-center justify-center ${
                  product.isCancellable ? "bg-emerald-500/15 text-emerald-500" : "bg-zinc-500/15 text-zinc-500"
                }`}>
                  {product.isCancellable ? <Check className="w-3.5 h-3.5" /> : <HelpCircle className="w-3.5 h-3.5" />}
                </span>
                <span>{product.isCancellable ? "Cancellable Order" : "Non-Cancellable"}</span>
              </div>
              <div className="flex items-center gap-2 text-xs font-medium">
                <span className={`w-5 h-5 rounded-full flex items-center justify-center ${
                  product.isReturnable ? "bg-emerald-500/15 text-emerald-500" : "bg-zinc-500/15 text-zinc-500"
                }`}>
                  {product.isReturnable ? <Check className="w-3.5 h-3.5" /> : <HelpCircle className="w-3.5 h-3.5" />}
                </span>
                <span>{product.isReturnable ? "Returnable Item" : "Non-Returnable"}</span>
              </div>
            </div>

            {/* Call to Action Button */}
            <button
              onClick={() => selectedVariation && addToCart(selectedVariation.id, 1)}
              disabled={!selectedVariation || selectedVariation.quantityAvailable <= 0}
              className="w-full flex justify-center py-3.5 px-4 border border-transparent rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 shadow-md shadow-indigo-500/20 active:scale-[0.98] transition-all disabled:opacity-50 disabled:pointer-events-none"
            >
              Add to Hostel Cart
            </button>
          </div>
        </div>

        {/* Similar Products */}
        {similarProducts.length > 0 && (
          <div className="border-t border-border pt-12">
            <h3 className="text-xl font-bold tracking-tight mb-6">Similar Products You Might Need</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {similarProducts.slice(0, 4).map((prod) => (
                <Link
                  key={prod.id}
                  href={`/customer/products/${prod.id}`}
                  className="glass-panel border border-border hover:border-indigo-500/30 rounded-xl overflow-hidden group flex flex-col transform hover:-translate-y-1 transition-all duration-300 shadow-sm"
                >
                  <div className="relative aspect-video w-full overflow-hidden bg-zinc-200 dark:bg-zinc-800">
                    <img
                      src={prod.image || prod.variations?.[0]?.primaryImage}
                      alt={prod.name}
                      className="h-full w-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <span className="text-[9px] uppercase font-bold text-muted-foreground">{prod.brand}</span>
                      <h4 className="font-bold text-xs text-foreground mt-1 line-clamp-1 group-hover:text-indigo-400 transition-colors">
                        {prod.name}
                      </h4>
                    </div>
                    <div className="flex items-center justify-between mt-3 pt-3 border-t border-border/50">
                      <span className="text-xs font-bold text-foreground">₹{(prod.minPrice ?? prod.variations?.[0]?.price ?? 0).toLocaleString("en-IN")}</span>
                      <span className="text-[9px] font-semibold text-indigo-500 flex items-center gap-0.5">
                        View <ArrowRight className="w-2.5 h-2.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
        {/* Lightbox Modal */}
        {isLightboxOpen && (
          <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/90 backdrop-blur-md animate-fade-in select-none">
            {/* Header controls */}
            <div className="absolute top-4 right-4 flex items-center gap-4 z-10">
              <button
                onClick={() => {
                  setIsLightboxOpen(false);
                  resetLightbox();
                }}
                className="p-2.5 bg-white/10 hover:bg-white/20 text-white rounded-full transition-all cursor-pointer border border-white/10"
                title="Close Lightbox"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="absolute top-4 left-4 text-white/80 text-xs font-semibold max-w-xs truncate hidden sm:block">
              {product.name}
            </div>

            {/* Slider / Scale details in top-middle */}
            <div className="absolute top-4 flex items-center gap-3 bg-black/60 backdrop-blur-md px-4 py-2 rounded-full border border-white/15 z-10 text-white text-xs shadow-lg">
              <button onClick={zoomOut} className="hover:text-indigo-400 p-1 cursor-pointer">
                <ZoomOut className="w-4 h-4" />
              </button>
              <input
                type="range"
                min="1"
                max="5"
                step="0.1"
                value={lightboxScale}
                onChange={(e) => {
                  const scaleVal = Number(e.target.value);
                  setLightboxScale(scaleVal);
                  if (scaleVal === 1) setLightboxPan({ x: 0, y: 0 });
                }}
                className="w-24 sm:w-32 accent-indigo-500 h-1 rounded bg-white/20 cursor-pointer"
              />
              <button onClick={zoomIn} className="hover:text-indigo-400 p-1 cursor-pointer">
                <ZoomIn className="w-4 h-4" />
              </button>
              <span className="font-mono font-bold w-10 text-right">
                {Math.round(lightboxScale * 100)}%
              </span>
              <button onClick={resetLightbox} className="text-[10px] bg-white/10 hover:bg-white/20 px-2 py-0.5 rounded uppercase font-bold tracking-wider cursor-pointer border border-white/10">
                Reset
              </button>
            </div>

            {/* Image Canvas Container */}
            <div
              onWheel={handleLightboxWheel}
              onMouseDown={handleLightboxMouseDown}
              onMouseMove={handleLightboxMouseMove}
              onMouseUp={handleLightboxMouseUp}
              onMouseLeave={handleLightboxMouseUp}
              className={`w-full flex-1 flex items-center justify-center overflow-hidden cursor-grab active:cursor-grabbing ${
                lightboxScale > 1 ? "" : "cursor-default"
              }`}
            >
              <div
                style={{
                  transform: `translate(${lightboxPan.x}px, ${lightboxPan.y}px) scale(${lightboxScale})`,
                  transition: isLightboxDragging ? "none" : "transform 0.2s cubic-bezier(0.16, 1, 0.3, 1)",
                }}
                className="max-w-[85vw] max-h-[80vh] flex items-center justify-center"
              >
                <img
                  src={activeImage}
                  alt={product.name}
                  className="max-w-full max-h-full object-contain rounded shadow-2xl pointer-events-none"
                />
              </div>
            </div>

            {/* Bottom help bar */}
            <div className="absolute bottom-4 bg-black/60 backdrop-blur-md border border-white/10 text-white/60 text-[10px] uppercase font-bold tracking-wider px-4 py-2 rounded-full pointer-events-none flex items-center gap-1.5 shadow-md">
              <Move className="w-3 h-3 text-indigo-400" /> Scroll Mouse Wheel to Zoom • Drag to Move when Zoomed
            </div>
          </div>
        )}

        {/* EXPLODED PART COMPARTMENTS DRAWER */}
        {isExplodedOpen && (
          <div className="fixed inset-0 z-50 flex justify-end animate-fade-in select-none">
            {/* Backdrop */}
            <div 
              onClick={() => setIsExplodedOpen(false)}
              className="absolute inset-0 bg-black/75 backdrop-blur-xs transition-opacity"
            />

            {/* Panel container */}
            <div className="relative w-full max-w-lg h-full bg-background border-l border-border shadow-2xl flex flex-col justify-between p-6 overflow-hidden animate-scale-in">
              
              {/* Close Button */}
              <button
                onClick={() => setIsExplodedOpen(false)}
                className="absolute top-4 right-4 p-2 hover:bg-black/5 dark:hover:bg-white/5 rounded-full text-muted-foreground hover:text-foreground cursor-pointer transition-colors z-10"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Header */}
              <div className="text-left">
                <span className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest flex items-center gap-1">
                  <Layers className="w-3.5 h-3.5" /> Compartment Inspector
                </span>
                <h3 className="text-xl font-black text-foreground mt-1">Exploded Product View</h3>
                <p className="text-[10px] text-muted-foreground mt-2 leading-relaxed">
                  Use the slider to separate the component layers. Click any hotspot or label to view technical specifications.
                </p>
              </div>

              {/* 3D Explosion Canvas Area */}
              <div className="flex-1 bg-zinc-100 dark:bg-zinc-950/40 rounded-2xl border border-border my-6 relative overflow-hidden flex items-center justify-center p-4">
                
                {/* Interactive Exploded Layout */}
                <div className="relative w-full max-w-[280px] h-[340px] flex flex-col items-center justify-center">
                  
                  {productId === "prod-wildcraft-backpack" && (
                    <>
                      {/* Top Lid Pocket */}
                      <div 
                        onClick={() => setSelectedPart("backpack-top")}
                        className={`absolute w-32 h-14 border rounded-xl bg-card shadow transition-all duration-300 flex items-center justify-center cursor-pointer p-2 ${
                          selectedPart === "backpack-top" ? "border-indigo-500 ring-2 ring-indigo-500/20" : "border-border hover:border-indigo-500/30"
                        }`}
                        style={{ transform: `translateY(${-60 - (explodeLevel * 1.0)}px)` }}
                      >
                        <span className="text-[10px] font-bold text-foreground truncate">1. Quick-Access Lid</span>
                      </div>

                      {/* Shoulder Straps */}
                      <div 
                        onClick={() => setSelectedPart("backpack-straps")}
                        className={`absolute w-40 h-16 border rounded-xl bg-card shadow transition-all duration-300 flex items-center justify-center cursor-pointer p-2 ${
                          selectedPart === "backpack-straps" ? "border-indigo-500 ring-2 ring-indigo-500/20" : "border-border hover:border-indigo-500/30"
                        }`}
                        style={{ transform: `translateY(${-15 - (explodeLevel * 0.4)}px) translateZ(20px)` }}
                      >
                        <span className="text-[10px] font-bold text-foreground truncate">2. Mesh Shoulder Straps</span>
                      </div>

                      {/* Laptop Sleeve */}
                      <div 
                        onClick={() => setSelectedPart("backpack-sleeve")}
                        className={`absolute w-36 h-28 border rounded-xl bg-card shadow transition-all duration-300 flex items-center justify-center cursor-pointer p-2 ${
                          selectedPart === "backpack-sleeve" ? "border-indigo-500 ring-2 ring-indigo-500/20" : "border-border hover:border-indigo-500/30"
                        }`}
                        style={{ transform: `translateY(${15 + (explodeLevel * 0.2)}px) rotateX(15deg)` }}
                      >
                        <span className="text-[10px] font-bold text-foreground truncate">3. Padded Laptop Sleeve</span>
                      </div>

                      {/* Main Compartment Body */}
                      <div 
                        onClick={() => setSelectedPart("backpack-main")}
                        className={`absolute w-44 h-36 border rounded-xl bg-card shadow transition-all duration-300 flex items-center justify-center cursor-pointer p-2 ${
                          selectedPart === "backpack-main" ? "border-indigo-500 ring-2 ring-indigo-500/20" : "border-border hover:border-indigo-500/30"
                        }`}
                        style={{ transform: `translateY(${50 + (explodeLevel * 0.75)}px)` }}
                      >
                        <span className="text-[10px] font-bold text-foreground truncate">4. 45L Main Cargo Space</span>
                      </div>

                      {/* Reinforced Rubber Bottom Base */}
                      <div 
                        onClick={() => setSelectedPart("backpack-base")}
                        className={`absolute w-36 h-12 border rounded-xl bg-card shadow transition-all duration-300 flex items-center justify-center cursor-pointer p-2 ${
                          selectedPart === "backpack-base" ? "border-indigo-500 ring-2 ring-indigo-500/20" : "border-border hover:border-indigo-500/30"
                        }`}
                        style={{ transform: `translateY(${95 + (explodeLevel * 1.2)}px)` }}
                      >
                        <span className="text-[10px] font-bold text-foreground truncate">5. Waterproof Bottom Panel</span>
                      </div>
                    </>
                  )}

                  {productId === "prod-led-lamp" && (
                    <>
                      {/* LED Plate Head */}
                      <div 
                        onClick={() => setSelectedPart("lamp-head")}
                        className={`absolute w-32 h-12 border rounded-xl bg-card shadow transition-all duration-300 flex items-center justify-center cursor-pointer p-2 ${
                          selectedPart === "lamp-head" ? "border-indigo-500 ring-2 ring-indigo-500/20" : "border-border hover:border-indigo-500/30"
                        }`}
                        style={{ transform: `translateY(${-80 - (explodeLevel * 1.1)}px)` }}
                      >
                        <span className="text-[10px] font-bold text-foreground truncate">1. Eye-Care LED Plate</span>
                      </div>

                      {/* Flexible Arm Gooseneck */}
                      <div 
                        onClick={() => setSelectedPart("lamp-arm")}
                        className={`absolute w-12 h-24 border rounded-xl bg-card shadow transition-all duration-300 flex items-center justify-center cursor-pointer p-2 ${
                          selectedPart === "lamp-arm" ? "border-indigo-500 ring-2 ring-indigo-500/20" : "border-border hover:border-indigo-500/30"
                        }`}
                        style={{ transform: `translateY(${-15 - (explodeLevel * 0.35)}px)` }}
                      >
                        <span className="text-[10px] font-bold text-foreground [writing-mode:vertical-lr] truncate">2. Silicone Neck</span>
                      </div>

                      {/* Digital LCD Panel */}
                      <div 
                        onClick={() => setSelectedPart("lamp-lcd")}
                        className={`absolute w-24 h-16 border rounded-xl bg-card shadow transition-all duration-300 flex items-center justify-center cursor-pointer p-2 ${
                          selectedPart === "lamp-lcd" ? "border-indigo-500 ring-2 ring-indigo-500/20" : "border-border hover:border-indigo-500/30"
                        }`}
                        style={{ transform: `translateY(${25 + (explodeLevel * 0.3)}px)` }}
                      >
                        <span className="text-[10px] font-bold text-foreground truncate">3. Digital LCD Base</span>
                      </div>

                      {/* Glass base control plate */}
                      <div 
                        onClick={() => setSelectedPart("lamp-base")}
                        className={`absolute w-40 h-14 border rounded-xl bg-card shadow transition-all duration-300 flex items-center justify-center cursor-pointer p-2 ${
                          selectedPart === "lamp-base" ? "border-indigo-500 ring-2 ring-indigo-500/20" : "border-border hover:border-indigo-500/30"
                        }`}
                        style={{ transform: `translateY(${65 + (explodeLevel * 0.85)}px)` }}
                      >
                        <span className="text-[10px] font-bold text-foreground truncate">4. Capacitive Touch Base</span>
                      </div>

                      {/* Back USB interface */}
                      <div 
                        onClick={() => setSelectedPart("lamp-usb")}
                        className={`absolute w-28 h-10 border rounded-xl bg-card shadow transition-all duration-300 flex items-center justify-center cursor-pointer p-2 ${
                          selectedPart === "lamp-usb" ? "border-indigo-500 ring-2 ring-indigo-500/20" : "border-border hover:border-indigo-500/30"
                        }`}
                        style={{ transform: `translateY(${105 + (explodeLevel * 1.3)}px)` }}
                      >
                        <span className="text-[10px] font-bold text-foreground truncate">5. USB Charger Port</span>
                      </div>
                    </>
                  )}

                  {productId === "prod-milton-bottle" && (
                    <>
                      {/* Spill-Proof Threaded Lid Cap */}
                      <div 
                        onClick={() => setSelectedPart("bottle-cap")}
                        className={`absolute w-24 h-12 border rounded-xl bg-card shadow transition-all duration-300 flex items-center justify-center cursor-pointer p-2 ${
                          selectedPart === "bottle-cap" ? "border-indigo-500 ring-2 ring-indigo-500/20" : "border-border hover:border-indigo-500/30"
                        }`}
                        style={{ transform: `translateY(${-75 - (explodeLevel * 1.0)}px)` }}
                      >
                        <span className="text-[10px] font-bold text-foreground truncate">1. Threaded Cap Lid</span>
                      </div>

                      {/* Food-Grade outer Steel Case */}
                      <div 
                        onClick={() => setSelectedPart("bottle-outer")}
                        className={`absolute w-36 h-28 border rounded-xl bg-card shadow transition-all duration-300 flex items-center justify-center cursor-pointer p-2 ${
                          selectedPart === "bottle-outer" ? "border-indigo-500 ring-2 ring-indigo-500/20" : "border-border hover:border-indigo-500/30"
                        }`}
                        style={{ transform: `translateY(${-10 - (explodeLevel * 0.35)}px)` }}
                      >
                        <span className="text-[10px] font-bold text-foreground truncate">2. Brushed Steel Shell</span>
                      </div>

                      {/* Vacuum Isolation gap */}
                      <div 
                        onClick={() => setSelectedPart("bottle-vacuum")}
                        className={`absolute w-28 h-32 border rounded-xl bg-card/90 shadow transition-all duration-300 flex items-center justify-center cursor-pointer p-2 ${
                          selectedPart === "bottle-vacuum" ? "border-indigo-500 ring-2 ring-indigo-500/20" : "border-border hover:border-indigo-500/30"
                        }`}
                        style={{ transform: `translateY(${25 + (explodeLevel * 0.3)}px)` }}
                      >
                        <span className="text-[10px] font-bold text-foreground truncate">3. Vacuum Insulation</span>
                      </div>

                      {/* Reflective Copper Coated Inner Liner */}
                      <div 
                        onClick={() => setSelectedPart("bottle-inner")}
                        className={`absolute w-20 h-28 border rounded-xl bg-card shadow transition-all duration-300 flex items-center justify-center cursor-pointer p-2 ${
                          selectedPart === "bottle-inner" ? "border-indigo-500 ring-2 ring-indigo-500/20" : "border-border hover:border-indigo-500/30"
                        }`}
                        style={{ transform: `translateY(${75 + (explodeLevel * 0.95)}px)` }}
                      >
                        <span className="text-[10px] font-bold text-foreground truncate">4. Copper Liner Wall</span>
                      </div>
                    </>
                  )}

                </div>
              </div>

              {/* Explosion Slider Control */}
              <div className="p-4 bg-black/5 dark:bg-white/5 border border-border rounded-2xl flex items-center gap-3">
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest shrink-0">Explosion Ratio</span>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={explodeLevel}
                  onChange={(e) => setExplodeLevel(Number(e.target.value))}
                  className="flex-1 accent-indigo-500 h-1.5 bg-border rounded-lg cursor-pointer"
                />
                <span className="text-[10px] font-mono font-bold text-foreground w-10 text-right">{explodeLevel}%</span>
              </div>

              {/* Exploded part specification detail panel */}
              <div className="mt-4 p-4 border border-border rounded-2xl bg-card min-h-24 text-left">
                {selectedPart ? (
                  <>
                    {/* BACKPACK PARTS */}
                    {selectedPart === "backpack-top" && (
                      <div>
                        <h4 className="text-xs font-bold text-indigo-500">Quick-Access Lid Pocket</h4>
                        <p className="text-[10px] text-muted-foreground mt-1 leading-relaxed">
                          Top-positioned zipper pocket customized for keys, identification, charger bricks, and student bus cards. Fully storm-shielded.
                        </p>
                      </div>
                    )}
                    {selectedPart === "backpack-straps" && (
                      <div>
                        <h4 className="text-xs font-bold text-indigo-500">Ergonomic Mesh Shoulder Straps</h4>
                        <p className="text-[10px] text-muted-foreground mt-1 leading-relaxed">
                          Contoured straps featuring premium padding, moisture-wicking spacer mesh, and load-adjuster chest straps to decrease spine load.
                        </p>
                      </div>
                    )}
                    {selectedPart === "backpack-sleeve" && (
                      <div>
                        <h4 className="text-xs font-bold text-indigo-500">Padded 16" Laptop Sleeve</h4>
                        <p className="text-[10px] text-muted-foreground mt-1 leading-relaxed">
                          Suspended pocket engineered with dense EVA foam panels. Safeguards devices from direct desk impacts and drop compression.
                        </p>
                      </div>
                    )}
                    {selectedPart === "backpack-main" && (
                      <div>
                        <h4 className="text-xs font-bold text-indigo-500">45L Main Cargo Space</h4>
                        <p className="text-[10px] text-muted-foreground mt-1 leading-relaxed">
                          Massive internal storage woven from high-density, water-resistant ripstop canvas. Room for folders, textbooks, jackets, and gym clothes.
                        </p>
                      </div>
                    )}
                    {selectedPart === "backpack-base" && (
                      <div>
                        <h4 className="text-xs font-bold text-indigo-500">Waterproof Rubber Bottom Panel</h4>
                        <p className="text-[10px] text-muted-foreground mt-1 leading-relaxed">
                          Heavy-duty reinforced tarp-base that prevents water seeping inside the cargo base when set on wet library floors or grass fields.
                        </p>
                      </div>
                    )}

                    {/* LAMP PARTS */}
                    {selectedPart === "lamp-head" && (
                      <div>
                        <h4 className="text-xs font-bold text-indigo-500">Eye-Care LED Light Plate</h4>
                        <p className="text-[10px] text-muted-foreground mt-1 leading-relaxed">
                          Dimmable frosted plate containing 40 individual SMD lights. Renders soft daylight colors to avoid eye strain during exams.
                        </p>
                      </div>
                    )}
                    {selectedPart === "lamp-arm" && (
                      <div>
                        <h4 className="text-xs font-bold text-indigo-500">Flexible Silicone Gooseneck</h4>
                        <p className="text-[10px] text-muted-foreground mt-1 leading-relaxed">
                          High-tensile spring-steel core encased in clean, touchable silicone. Supports multi-angle twists to light up small desk targets.
                        </p>
                      </div>
                    )}
                    {selectedPart === "lamp-lcd" && (
                      <div>
                        <h4 className="text-xs font-bold text-indigo-500">Digital LCD Calendar Panel</h4>
                        <p className="text-[10px] text-muted-foreground mt-1 leading-relaxed">
                          Low-draw screen tracking time, date, and temperature sensors. Helps stay oriented on early-morning study schedules.
                        </p>
                      </div>
                    )}
                    {selectedPart === "lamp-base" && (
                      <div>
                        <h4 className="text-xs font-bold text-indigo-500">Touch Controller Glass Base</h4>
                        <p className="text-[10px] text-muted-foreground mt-1 leading-relaxed">
                          Integrated touch sensor switches controlling 3 distinct color temperatures and a 5-level brightness scale.
                        </p>
                      </div>
                    )}
                    {selectedPart === "lamp-usb" && (
                      <div>
                        <h4 className="text-xs font-bold text-indigo-500">USB Charger Output Port</h4>
                        <p className="text-[10px] text-muted-foreground mt-1 leading-relaxed">
                          Back-mounted 5V/1A Type-A USB socket. Safely outputs power to charge phones, tablets, or powerbanks directly on the study desk.
                        </p>
                      </div>
                    )}

                    {/* BOTTLE PARTS */}
                    {selectedPart === "bottle-cap" && (
                      <div>
                        <h4 className="text-xs font-bold text-indigo-500">Threaded Spill-Proof Lid Cap</h4>
                        <p className="text-[10px] text-muted-foreground mt-1 leading-relaxed">
                          Threaded cap with secure silicone seals designed to block air exchange and prevent spills inside student backpacks.
                        </p>
                      </div>
                    )}
                    {selectedPart === "bottle-outer" && (
                      <div>
                        <h4 className="text-xs font-bold text-indigo-500">Thermosteel Outer Brushed Steel Shell</h4>
                        <p className="text-[10px] text-muted-foreground mt-1 leading-relaxed">
                          Woven from 18/8 food-grade stainless steel. Dent-resistant exterior that is easily cleanable and keeps its form on rough usage.
                        </p>
                      </div>
                    )}
                    {selectedPart === "bottle-vacuum" && (
                      <div>
                        <h4 className="text-xs font-bold text-indigo-500">Vacuum Insulation Chamber</h4>
                        <p className="text-[10px] text-muted-foreground mt-1 leading-relaxed">
                          Airless insulation barrier between dual steel walls. Eliminates conduction currents, locking hot or cold temperatures up to 24h.
                        </p>
                      </div>
                    )}
                    {selectedPart === "bottle-inner" && (
                      <div>
                        <h4 className="text-xs font-bold text-indigo-500">Copper Coated Inner Retaining Liner</h4>
                        <p className="text-[10px] text-muted-foreground mt-1 leading-relaxed">
                          Inner wall copper spray coating that blocks heat radiation loss, improving the thermal efficiency of hot tea or ice water.
                        </p>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="h-full flex items-center justify-center text-xs text-muted-foreground italic">
                    Click on any floating layer label to inspect technical specifications.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
