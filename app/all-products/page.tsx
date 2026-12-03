"use client";

import Image from "next/image";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  ShoppingBag,
  MessageCircle,
  Share2,
  ChevronLeft,
  ChevronRight,
  Plus,
  Minus,
  Sparkles,
  Heart,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import CartDrawer, { CartItem } from "@/components/CartDrawer";
import Lottie from "lottie-react";
import loadingAnimation from "@/public/assets/loading.json";
import { toast } from "sonner";

interface ProductImage {
  id: string;
  imageUrl: string;
  isMain: boolean;
  order: number;
}

interface Category {
  id: string;
  category: {
    id: string;
    name: string;
    slug: string;
  };
}

interface Product {
  id: string;
  productCode: string;
  name: string;
  description: string | null;
  price: number | null;
  images: ProductImage[];
  categories: Category[];
}

export default function AllProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [modalQty, setModalQty] = useState(1);
  const [showFullDescription, setShowFullDescription] = useState(false);
  const [loadingImages, setLoadingImages] = useState<{ [key: string]: boolean }>({});
  const [initialLoading, setInitialLoading] = useState(true);
  const [fadeIn, setFadeIn] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartLoaded, setIsCartLoaded] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    let active = true;

    const init = async () => {
      try {
        const savedCart = localStorage.getItem("oursee_cart");
        if (savedCart && active) {
          setCartItems(JSON.parse(savedCart));
        }
      } catch (error) {
        console.error("Error loading cart from localStorage:", error);
      } finally {
        if (active) setIsCartLoaded(true);
      }

      try {
        const res = await fetch("/api/products?limit=1000");
        const data = await res.json();
        const fetchedProducts: Product[] = data.data || data;
        if (!active) return;
        setProducts(fetchedProducts);

        const categorySlug = new URLSearchParams(window.location.search).get("category");
        if (categorySlug) {
          const category = fetchedProducts
            .flatMap((product) => product.categories.map((productCategory) => productCategory.category))
            .find((item) => item.slug === categorySlug);

          if (category) {
            setSelectedCategory(category.id);
          }
        }
      } catch (error) {
        console.error("Error fetching products:", error);
      } finally {
        if (active) setLoading(false);
      }
    };

    init();

    // Splash loading sama seperti saat pertama kali membuka website
    const timer = setTimeout(() => {
      setInitialLoading(false);
      setTimeout(() => setFadeIn(true), 50);
    }, 2000);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    if (isCartLoaded) {
      try {
        localStorage.setItem("oursee_cart", JSON.stringify(cartItems));
      } catch (error) {
        console.error("Error saving cart to localStorage:", error);
      }
    }
  }, [cartItems, isCartLoaded]);

  // Collect unique categories
  const allCategories = Array.from(new Map(products.flatMap((p) => p.categories.map((pc) => pc.category)).map((c) => [c.id, c])).values());

  const filtered = products.filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchCategory = selectedCategory === "all" || p.categories.some((pc) => pc.category.id === selectedCategory);
    return matchSearch && matchCategory;
  });

  const addToCart = (e: React.MouseEvent, product: Product, quantity: number = 1) => {
    e.stopPropagation();
    const mainImage = product.images.find((img) => img.isMain) || product.images[0];
    setCartItems((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) {
        return prev.map((i) => (i.id === product.id ? { ...i, quantity: i.quantity + quantity } : i));
      }
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          price: product.price,
          imageUrl: mainImage?.imageUrl ?? "",
          quantity,
        },
      ];
    });
    toast.success(`${product.name}${quantity > 1 ? ` (×${quantity})` : ""} ditambahkan ke keranjang`, {
      action: {
        label: "Lihat Keranjang",
        onClick: () => {
          setIsModalOpen(false);
          setIsCartOpen(true);
        },
      },
    });
  };

  const handleShare = async (product: Product) => {
    const shareData = {
      title: product.name,
      text: `${product.name}${product.price ? ` - Rp ${product.price.toLocaleString("id-ID")}` : ""}\nLihat koleksi kami di Oursee.co`,
      url: window.location.href,
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch {
        // user cancelled
      }
    } else {
      try {
        await navigator.clipboard.writeText(`${shareData.title}\n${shareData.text}\n${shareData.url}`);
        toast.success("Link produk disalin ke clipboard!");
      } catch {
        toast.error("Gagal menyalin link produk.");
      }
    }
  };

  const removeFromCart = (id: string) => {
    setCartItems((prev) => prev.filter((i) => i.id !== id));
  };

  const updateCartQty = (id: string, qty: number) => {
    setCartItems((prev) => prev.map((i) => (i.id === id ? { ...i, quantity: qty } : i)));
  };

  const openModal = (product: Product) => {
    setSelectedProduct(product);
    const mainIdx = product.images.findIndex((img) => img.isMain);
    setCurrentImageIndex(mainIdx >= 0 ? mainIdx : 0);
    setModalQty(1);
    setShowFullDescription(false);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setShowFullDescription(false);
    setCurrentImageIndex(0);
    setModalQty(1);
  };

  const nextImage = () => {
    if (selectedProduct && currentImageIndex < selectedProduct.images.length - 1) {
      setCurrentImageIndex((prev) => prev + 1);
    }
  };

  const prevImage = () => {
    if (currentImageIndex > 0) {
      setCurrentImageIndex((prev) => prev - 1);
    }
  };

  const handleImageLoad = (id: string) => {
    setLoadingImages((prev) => ({ ...prev, [id]: false }));
  };

  const handleImageLoadStart = (id: string) => {
    setLoadingImages((prev) => ({ ...prev, [id]: true }));
  };

  useEffect(() => {
    if (!isModalOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsModalOpen(false);
        setShowFullDescription(false);
        setCurrentImageIndex(0);
        setModalQty(1);
      } else if (e.key === "ArrowRight") {
        const maxIdx = (selectedProduct?.images.length ?? 1) - 1;
        setCurrentImageIndex((prev) => (prev < maxIdx ? prev + 1 : prev));
      } else if (e.key === "ArrowLeft") {
        setCurrentImageIndex((prev) => (prev > 0 ? prev - 1 : prev));
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "unset";
    };
  }, [isModalOpen, selectedProduct]);

  if (initialLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-4">
          <Lottie animationData={loadingAnimation} loop={true} />
        </div>
      </div>
    );
  }

  return (
    <div className={`font-jakarta bg-white text-gray-900 min-h-screen transition-opacity duration-500 ${fadeIn ? "opacity-100" : "opacity-0"}`}>
      <Navbar cartCount={cartItems.reduce((sum, i) => sum + i.quantity, 0)} onCartOpen={() => setIsCartOpen(true)} />

      <div className="pt-24 pb-20 max-w-7xl mx-auto px-6">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-4xl md:text-6xl font-serif font-bold text-black tracking-wide">
            All{" "}
            <span className="font-citadel italic font-normal" style={{ color: "#162E93" }}>
              Products
            </span>
          </h1>
          <p className="mt-4 text-gray-500">Temukan koleksi lengkap buket bunga &amp; seserahan kami</p>
        </div>

        {/* Layout: Sidebar + Content */}
        <div className="grid grid-cols-1 md:grid-cols-[minmax(9rem,11rem)_minmax(0,1fr)] gap-6 md:gap-8 items-start">
          {/* LEFT SIDEBAR */}
          <aside className="w-full md:sticky md:top-28 space-y-6">
            {/* Search */}
            <div className="relative">
              <svg className="pointer-events-none absolute left-3.5 top-0 bottom-0 my-auto w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ color: "#162E93" }}>
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" />
              </svg>
              <input
                type="text"
                placeholder="Cari produk..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm focus:outline-none transition"
                style={{ backgroundColor: "#e7eafd", color: "#162E93", border: "none" }}
              />
            </div>

            {/* Filters label */}
            <p className="text-lg font-bold text-gray-900">Filters</p>

            {/* Categories */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: "#162E93" }}>
                Kategori ({allCategories.length})
              </p>
              <ul className="space-y-2">
                <li>
                  <button
                    onClick={() => setSelectedCategory("all")}
                    className={`text-sm flex items-center gap-2 w-full text-left transition-colors ${selectedCategory === "all" ? "font-semibold" : "text-gray-500 hover:text-gray-800"}`}
                    style={selectedCategory === "all" ? { color: "#162E93" } : {}}
                  >
                    <span className={`w-3 h-3 rounded-sm border shrink-0 ${selectedCategory === "all" ? "border-transparent" : "border-gray-300"}`} style={selectedCategory === "all" ? { backgroundColor: "#162E93" } : {}} />
                    Semua
                  </button>
                </li>
                {allCategories.map((cat) => (
                  <li key={cat.id}>
                    <button
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`text-sm flex items-center gap-2 w-full text-left transition-colors ${selectedCategory === cat.id ? "font-semibold" : "text-gray-500 hover:text-gray-800"}`}
                      style={selectedCategory === cat.id ? { color: "#162E93" } : {}}
                    >
                      <span className={`w-3 h-3 rounded-sm border shrink-0`} style={selectedCategory === cat.id ? { backgroundColor: "#162E93", borderColor: "#162E93" } : { borderColor: "#d1d5db" }} />
                      {cat.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Count */}
            {!loading && (
              <p className="text-xs text-gray-400">
                <span className="font-semibold" style={{ color: "#162E93" }}>
                  {filtered.length}
                </span>{" "}
                produk
              </p>
            )}

            {/* Reset */}
            {(selectedCategory !== "all" || search !== "") && (
              <button
                onClick={() => {
                  setSelectedCategory("all");
                  setSearch("");
                }}
                className="text-xs underline text-gray-400 hover:text-gray-600 transition-colors"
              >
                Reset filter
              </button>
            )}
          </aside>

          {/* RIGHT CONTENT */}
          <div className="flex-1 min-w-0">
            {/* Grid */}
            {loading ? (
              <div className="flex justify-center py-24">
                <div className="w-32 h-32">
                  <Lottie animationData={loadingAnimation} loop={true} />
                </div>
              </div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-24 text-gray-400">
                <p className="text-lg">Tidak ada produk ditemukan.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                {filtered.map((item) => {
                  const mainImage = item.images.find((img) => img.isMain) || item.images[0];
                  const isImgLoading = loadingImages[item.id] !== false;

                  return (
                    <div
                      key={item.id}
                      className="relative cursor-pointer rounded-2xl overflow-hidden bg-white border hover:shadow-xl transition-all duration-300 hover:-translate-y-1 p-4"
                      style={{ borderColor: "#e7eafd" }}
                      onClick={() => openModal(item)}
                    >
                      {isImgLoading && (
                        <div className="absolute inset-0 h-60 bg-gray-100 animate-pulse rounded-xl flex items-center justify-center">
                          <span className="text-gray-400 text-xs">Loading...</span>
                        </div>
                      )}
                      <div className={`transition-opacity duration-300 rounded-xl overflow-hidden ${isImgLoading ? "opacity-0" : "opacity-100"}`}>
                        {mainImage && (
                          <Image
                            src={mainImage.imageUrl}
                            alt={item.name}
                            width={300}
                            height={240}
                            className="w-full h-56 object-contain bg-gray-50 rounded-xl"
                            onLoad={() => handleImageLoad(item.id)}
                            onLoadStart={() => handleImageLoadStart(item.id)}
                            loading="lazy"
                          />
                        )}
                      </div>

                      <h3 className="mt-3 font-semibold text-sm text-gray-900 line-clamp-2">{item.name}</h3>

                      {item.categories.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {item.categories.slice(0, 2).map((pc) => (
                            <span key={pc.id} className="px-2 py-0.5 text-[10px] rounded-full border" style={{ backgroundColor: "#e7eafd", color: "#162E93", borderColor: "#b6bfe7" }}>
                              {pc.category.name}
                            </span>
                          ))}
                        </div>
                      )}

                      <p className="text-sm mt-2 font-medium" style={{ color: "#162E93" }}>
                        {item.price ? `Rp ${item.price.toLocaleString()}` : "Hubungi kami"}
                      </p>

                      <button
                        type="button"
                        onClick={(e) => addToCart(e, item)}
                        className="mt-3 inline-block w-full text-center px-4 py-2 border border-[#162E93] text-[#162E93] hover:bg-[#162E93] hover:text-white rounded-full text-xs font-medium transition cursor-pointer"
                      >
                        Masukkan ke Keranjang
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Cart Drawer */}
      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} items={cartItems} onRemove={removeFromCart} onUpdateQty={updateCartQty} />

      {/* Modal Detail Produk */}
      <AnimatePresence>
        {isModalOpen && selectedProduct && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-3 sm:p-5"
            onClick={closeModal}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ type: "spring", damping: 26, stiffness: 320 }}
              className="relative bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[92vh] overflow-hidden border border-[#e7eafd] flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Floating Top-Right Controls */}
              <div className="absolute top-4 right-4 z-30 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleShare(selectedProduct)}
                  className="w-9 h-9 rounded-full bg-white/90 backdrop-blur-xs border border-gray-200/80 shadow-xs flex items-center justify-center text-gray-600 hover:text-[#162E93] hover:border-[#162E93]/40 transition-all cursor-pointer"
                  aria-label="Bagikan produk"
                  title="Bagikan produk"
                >
                  <Share2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={closeModal}
                  className="w-9 h-9 rounded-full bg-white/90 backdrop-blur-xs border border-gray-200/80 shadow-xs flex items-center justify-center text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-all cursor-pointer"
                  aria-label="Tutup detail produk"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="overflow-y-auto flex-1">
                <div className="grid md:grid-cols-12 min-h-full">
                  {/* Left: Product Gallery */}
                  <div className="md:col-span-6 bg-gradient-to-br from-[#f5f7ff] to-[#eef1fe] p-5 sm:p-7 flex flex-col justify-between">
                    <div className="relative aspect-square rounded-2xl overflow-hidden bg-white border border-[#e2e6fb] shadow-xs group">
                      {selectedProduct.images && selectedProduct.images.length > 0 ? (
                        <Image
                          src={selectedProduct.images[currentImageIndex]?.imageUrl || selectedProduct.images[0].imageUrl}
                          alt={selectedProduct.name}
                          fill
                          sizes="(max-width: 768px) 100vw, 460px"
                          className="object-contain p-4 transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-gray-300">
                          <ShoppingBag className="w-12 h-12 mb-2" />
                          <span className="text-xs">Foto tidak tersedia</span>
                        </div>
                      )}

                      {selectedProduct.images && selectedProduct.images.length > 1 && (
                        <>
                          <button
                            type="button"
                            onClick={prevImage}
                            disabled={currentImageIndex === 0}
                            className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/95 rounded-full shadow-md flex items-center justify-center text-gray-800 hover:bg-[#162E93] hover:text-white transition-all disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                            aria-label="Foto sebelumnya"
                          >
                            <ChevronLeft className="w-5 h-5" />
                          </button>
                          <button
                            type="button"
                            onClick={nextImage}
                            disabled={currentImageIndex === selectedProduct.images.length - 1}
                            className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/95 rounded-full shadow-md flex items-center justify-center text-gray-800 hover:bg-[#162E93] hover:text-white transition-all disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                            aria-label="Foto berikutnya"
                          >
                            <ChevronRight className="w-5 h-5" />
                          </button>
                          <div className="absolute bottom-3 right-3 bg-black/60 backdrop-blur-xs text-white px-2.5 py-1 rounded-full text-xs font-medium">
                            {currentImageIndex + 1} / {selectedProduct.images.length}
                          </div>
                        </>
                      )}
                    </div>

                    {/* Thumbnails */}
                    {selectedProduct.images && selectedProduct.images.length > 1 && (
                      <div className="grid grid-cols-5 gap-2 mt-4">
                        {selectedProduct.images.map((image, index) => (
                          <button
                            type="button"
                            key={image.id || index}
                            onClick={() => setCurrentImageIndex(index)}
                            className={`relative aspect-square rounded-xl overflow-hidden bg-white border-2 transition-all cursor-pointer ${
                              currentImageIndex === index
                                ? "border-[#162E93] ring-2 ring-[#162E93]/20 opacity-100 scale-[1.02]"
                                : "border-transparent opacity-60 hover:opacity-100"
                            }`}
                          >
                            <Image src={image.imageUrl} alt={`Tampilan ${index + 1}`} fill sizes="80px" className="object-cover" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Right: Product Info */}
                  <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-6">
                    <div className="space-y-5 pr-12 md:pr-0">
                      {/* Code & Categories */}
                      <div className="flex flex-wrap items-center gap-1.5 md:pr-20">
                        {selectedProduct.productCode && (
                          <span className="px-2.5 py-1 text-[11px] font-semibold tracking-wide uppercase rounded-full bg-gray-100 text-gray-600">
                            {selectedProduct.productCode}
                          </span>
                        )}
                        {selectedProduct.categories.map((pc) => (
                          <span
                            key={pc.id}
                            className="px-3 py-1 text-xs font-medium rounded-full"
                            style={{ backgroundColor: "#e7eafd", color: "#162E93" }}
                          >
                            {pc.category.name}
                          </span>
                        ))}
                      </div>

                      {/* Title */}
                      <div>
                        <h3 className="text-2xl sm:text-3xl font-serif font-bold text-gray-900 leading-snug">
                          {selectedProduct.name}
                        </h3>
                        <div className="mt-3 flex items-baseline gap-2.5">
                          <span className="text-2xl sm:text-3xl font-bold" style={{ color: "#162E93" }}>
                            {selectedProduct.price ? `Rp ${selectedProduct.price.toLocaleString("id-ID")}` : "Hubungi kami"}
                          </span>
                          {selectedProduct.price && modalQty > 1 && (
                            <span className="text-xs font-medium text-gray-400">
                              Total: Rp {(selectedProduct.price * modalQty).toLocaleString("id-ID")}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Florist Highlights */}
                      <div className="grid grid-cols-2 gap-2.5">
                        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#f7f8fe] border border-[#e7eafd]">
                          <Sparkles className="w-4 h-4 shrink-0 text-[#162E93]" />
                          <span className="text-xs font-medium text-gray-700">Dirangkai Fresh</span>
                        </div>
                        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#f7f8fe] border border-[#e7eafd]">
                          <Heart className="w-4 h-4 shrink-0 text-[#162E93]" />
                          <span className="text-xs font-medium text-gray-700">Bisa Custom Ucapan</span>
                        </div>
                      </div>

                      {/* Description */}
                      {selectedProduct.description && (
                        <div className="pt-4 border-t border-gray-100 space-y-2">
                          <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                            Deskripsi Produk
                          </p>
                          <div className="text-gray-600 leading-relaxed text-sm sm:text-[15px] whitespace-pre-line">
                            {showFullDescription || selectedProduct.description.length <= 200
                              ? selectedProduct.description
                              : `${selectedProduct.description.substring(0, 200)}...`}
                          </div>
                          {selectedProduct.description.length > 200 && (
                            <button
                              type="button"
                              onClick={() => setShowFullDescription((prev) => !prev)}
                              className="text-xs font-semibold hover:underline cursor-pointer"
                              style={{ color: "#162E93" }}
                            >
                              {showFullDescription ? "Sembunyikan deskripsi" : "Lihat selengkapnya"}
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Bottom Actions */}
                    <div className="space-y-3 pt-5 border-t border-gray-100">
                      {/* Quantity Selector */}
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                          Jumlah
                        </span>
                        <div className="inline-flex items-center rounded-xl border border-[#dce2fa] bg-[#f7f8fe] p-1">
                          <button
                            type="button"
                            onClick={() => setModalQty((q) => Math.max(1, q - 1))}
                            disabled={modalQty <= 1}
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-[#162E93] hover:bg-white disabled:opacity-35 transition-colors cursor-pointer"
                            aria-label="Kurangi jumlah"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-10 text-center text-sm font-bold text-gray-900">
                            {modalQty}
                          </span>
                          <button
                            type="button"
                            onClick={() => setModalQty((q) => q + 1)}
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-[#162E93] hover:bg-white transition-colors cursor-pointer"
                            aria-label="Tambah jumlah"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => addToCart(e, selectedProduct, modalQty)}
                        className="w-full py-3.5 px-6 rounded-xl font-semibold text-sm sm:text-base text-white bg-[#162E93] hover:bg-[#102270] active:scale-[0.99] transition-all flex items-center justify-center gap-2.5 shadow-md hover:shadow-lg cursor-pointer"
                      >
                        <ShoppingBag className="w-5 h-5" />
                        Masukkan ke Keranjang
                      </button>

                      <a
                        href={`https://wa.me/6285732286669?text=Halo%20Oursee,%20saya%20ingin%20memesan%20${encodeURIComponent(selectedProduct.name)}%20(Jumlah:%20${modalQty})`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-3 px-6 rounded-xl font-semibold text-sm text-emerald-700 bg-emerald-50 hover:bg-emerald-600 hover:text-white border border-emerald-200 hover:border-emerald-600 transition-all flex items-center justify-center gap-2"
                      >
                        <MessageCircle className="w-4 h-4" />
                        Tanya / Pesan via WhatsApp
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
