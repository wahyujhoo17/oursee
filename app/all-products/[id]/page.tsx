"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  Truck,
  MessageCircle,
  Share2,
  ShoppingBag,
  ArrowLeft,
} from "lucide-react";
import { toast } from "sonner";
import Navbar from "@/components/Navbar";
import CartDrawer, { CartItem } from "@/components/CartDrawer";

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

export default function ProductDetailPage() {
  const params = useParams<{ id: string }>();
  const productId = params?.id;

  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFoundError, setNotFoundError] = useState(false);

  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [showFullDescription, setShowFullDescription] = useState(false);

  // Cart state synced with localStorage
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
        console.error("Error loading cart:", error);
      } finally {
        if (active) setIsCartLoaded(true);
      }

      if (!productId) return;

      try {
        const res = await fetch(`/api/products/${productId}`);
        if (!res.ok) {
          if (active) setNotFoundError(true);
          return;
        }
        const data: Product = await res.json();
        if (!active) return;

        setProduct(data);
        const mainIdx = data.images.findIndex((img) => img.isMain);
        setCurrentImageIndex(mainIdx >= 0 ? mainIdx : 0);

        // Fetch related products
        const relRes = await fetch("/api/products?limit=20");
        if (relRes.ok && active) {
          const relJson = await relRes.json();
          const allList: Product[] = relJson.data || relJson;
          const categoryIds = new Set(data.categories.map((c) => c.category.id));
          const sameCategory = allList.filter(
            (p) =>
              p.id !== data.id &&
              p.categories.some((pc) => categoryIds.has(pc.category.id)),
          );
          const others = allList.filter(
            (p) =>
              p.id !== data.id && !sameCategory.some((sc) => sc.id === p.id),
          );
          setRelatedProducts([...sameCategory, ...others].slice(0, 4));
        }
      } catch (error) {
        console.error("Error fetching product detail:", error);
        if (active) setNotFoundError(true);
      } finally {
        if (active) setLoading(false);
      }
    };

    init();

    return () => {
      active = false;
    };
  }, [productId]);

  useEffect(() => {
    if (isCartLoaded) {
      try {
        localStorage.setItem("oursee_cart", JSON.stringify(cartItems));
      } catch (error) {
        console.error("Error saving cart:", error);
      }
    }
  }, [cartItems, isCartLoaded]);

  const addProductToCart = (item: Product, qty: number, openDrawer: boolean = false) => {
    const mainImage = item.images.find((img) => img.isMain) || item.images[0];
    setCartItems((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        return prev.map((i) => (i.id === item.id ? { ...i, quantity: i.quantity + qty } : i));
      }
      return [
        ...prev,
        {
          id: item.id,
          name: item.name,
          price: item.price,
          imageUrl: mainImage?.imageUrl ?? "",
          quantity: qty,
        },
      ];
    });

    if (openDrawer) {
      setIsCartOpen(true);
    } else {
      toast.success(`${item.name}${qty > 1 ? ` (×${qty})` : ""} dimasukkan ke keranjang`, {
        action: {
          label: "Lihat Keranjang",
          onClick: () => setIsCartOpen(true),
        },
      });
    }
  };

  const removeFromCart = (id: string) => {
    setCartItems((prev) => prev.filter((i) => i.id !== id));
  };

  const updateCartQty = (id: string, qty: number) => {
    setCartItems((prev) => prev.map((i) => (i.id === id ? { ...i, quantity: qty } : i)));
  };

  const handleShare = async () => {
    if (!product) return;
    const shareData = {
      title: product.name,
      text: `${product.name}${product.price ? ` - Rp ${product.price.toLocaleString("id-ID")}` : ""}\nLihat produk kami di Oursee.co`,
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

  const primaryCategory = product?.categories[0]?.category;
  const activeImage = product?.images[currentImageIndex] || product?.images[0];

  return (
    <div className="font-jakarta bg-white text-gray-900 min-h-screen flex flex-col">
      <Navbar
        cartCount={cartItems.reduce((sum, i) => sum + i.quantity, 0)}
        onCartOpen={() => setIsCartOpen(true)}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-5 sm:px-6 py-8 md:py-12">
        {loading ? (
          <div className="grid lg:grid-cols-2 gap-10 lg:gap-14 items-start">
            <div>
              <div className="aspect-square rounded-2xl bg-gray-100 animate-pulse" />
              <div className="grid grid-cols-4 gap-3 mt-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="aspect-square rounded-xl bg-gray-100 animate-pulse" />
                ))}
              </div>
            </div>
            <div className="space-y-5 pt-2">
              <div className="h-9 bg-gray-100 rounded-lg w-3/4 animate-pulse" />
              <div className="h-4 bg-gray-100 rounded w-full animate-pulse" />
              <div className="h-4 bg-gray-100 rounded w-2/3 animate-pulse" />
              <div className="h-8 bg-gray-100 rounded-lg w-1/3 animate-pulse mt-6" />
              <div className="grid grid-cols-2 gap-3.5 pt-4">
                <div className="h-12 bg-gray-100 rounded-full animate-pulse" />
                <div className="h-12 bg-gray-100 rounded-full animate-pulse" />
              </div>
            </div>
          </div>
        ) : notFoundError || !product ? (
          <div className="py-24 text-center">
            <div className="w-16 h-16 rounded-2xl bg-[#e7eafd] text-[#162E93] flex items-center justify-center mx-auto mb-4">
              <ShoppingBag className="w-7 h-7" />
            </div>
            <h1 className="text-2xl font-serif font-bold text-gray-900">
              Produk Tidak Ditemukan
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              Produk yang Anda cari mungkin sudah tidak tersedia atau tautan tidak valid.
            </p>
            <Link
              href="/all-products"
              className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold text-white bg-[#162E93] hover:bg-[#102270] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Kembali ke All Products
            </Link>
          </div>
        ) : (
          <>
            {/* Breadcrumb (matching clean AirPods-style top path) */}
            <nav
              className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-gray-400 mb-6 md:mb-8"
              aria-label="Breadcrumb"
            >
              <Link href="/" className="hover:text-[#162E93] transition-colors">
                Home
              </Link>
              <span>/</span>
              <Link href="/all-products" className="hover:text-[#162E93] transition-colors">
                All Products
              </Link>
              {primaryCategory && (
                <>
                  <span>/</span>
                  <Link
                    href={`/all-products?category=${primaryCategory.slug}`}
                    className="hover:text-[#162E93] transition-colors"
                  >
                    {primaryCategory.name}
                  </Link>
                </>
              )}
              <span>/</span>
              <span className="text-gray-900 font-semibold truncate max-w-[220px] sm:max-w-xs">
                {product.name}
              </span>
            </nav>

            {/* Main 2-Column Product Detail */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-start">
              {/* LEFT: Product Image + Thumbnail Strip */}
              <div>
                <div className="relative aspect-square w-full rounded-2xl bg-[#f6f6f6] overflow-hidden flex items-center justify-center group">
                  {activeImage ? (
                    <Image
                      src={activeImage.imageUrl}
                      alt={product.name}
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 560px"
                      className="object-contain p-6 sm:p-10 transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="flex flex-col items-center text-gray-300">
                      <ShoppingBag className="w-12 h-12 mb-2" />
                      <span className="text-xs">Foto tidak tersedia</span>
                    </div>
                  )}

                  {product.images.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() => setCurrentImageIndex((i) => Math.max(0, i - 1))}
                        disabled={currentImageIndex === 0}
                        className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 shadow-md flex items-center justify-center text-gray-800 hover:bg-[#162E93] hover:text-white transition-all disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                        aria-label="Foto sebelumnya"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setCurrentImageIndex((i) => Math.min(product.images.length - 1, i + 1))
                        }
                        disabled={currentImageIndex === product.images.length - 1}
                        className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 shadow-md flex items-center justify-center text-gray-800 hover:bg-[#162E93] hover:text-white transition-all disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                        aria-label="Foto berikutnya"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </>
                  )}
                </div>

                {/* 4-column Thumbnails */}
                {product.images.length > 1 && (
                  <div className="grid grid-cols-4 gap-3 mt-4">
                    {product.images.map((img, index) => {
                      const isActive = index === currentImageIndex;
                      return (
                        <button
                          key={img.id || index}
                          type="button"
                          onClick={() => setCurrentImageIndex(index)}
                          className={`relative aspect-square rounded-xl bg-[#f6f6f6] overflow-hidden border-2 transition-all cursor-pointer ${
                            isActive
                              ? "border-[#162E93] ring-2 ring-[#162E93]/15"
                              : "border-transparent hover:border-gray-300 opacity-75 hover:opacity-100"
                          }`}
                        >
                          <Image
                            src={img.imageUrl}
                            alt={`${product.name} - ${index + 1}`}
                            fill
                            sizes="140px"
                            className="object-contain p-2"
                          />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* RIGHT: Clean Editorial Info */}
              <div className="lg:pt-2">
                {/* Title + Share */}
                <div className="flex items-start justify-between gap-4">
                  <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight leading-tight">
                    {product.name}
                  </h1>
                  <button
                    type="button"
                    onClick={handleShare}
                    className="w-10 h-10 shrink-0 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 hover:text-[#162E93] hover:border-[#162E93] transition-colors cursor-pointer"
                    aria-label="Bagikan produk"
                    title="Bagikan produk"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Description */}
                {product.description && (
                  <div className="mt-3">
                    <p className="text-sm text-gray-500 leading-relaxed whitespace-pre-line">
                      {showFullDescription || product.description.length <= 200
                        ? product.description
                        : `${product.description.substring(0, 200)}...`}
                    </p>
                    {product.description.length > 200 && (
                      <button
                        type="button"
                        onClick={() => setShowFullDescription((prev) => !prev)}
                        className="mt-1.5 text-xs font-semibold text-[#162E93] hover:underline cursor-pointer"
                      >
                        {showFullDescription ? "Sembunyikan" : "Lihat selengkapnya"}
                      </button>
                    )}
                  </div>
                )}

                {/* Categories & Product Code */}
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  {product.productCode && (
                    <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                      Kode: {product.productCode}
                    </span>
                  )}
                  {product.categories.map((pc) => (
                    <Link
                      key={pc.id}
                      href={`/all-products?category=${pc.category.slug}`}
                      className="px-3 py-1 rounded-full text-xs font-medium bg-[#e7eafd] text-[#162E93] hover:bg-[#d8defc] transition-colors"
                    >
                      {pc.category.name}
                    </Link>
                  ))}
                </div>

                <hr className="my-6 border-gray-200" />

                {/* Price */}
                <div>
                  <div className="flex items-baseline gap-3">
                    <p className="text-2xl sm:text-3xl font-bold text-gray-900">
                      {product.price
                        ? `Rp ${product.price.toLocaleString("id-ID")}`
                        : "Hubungi kami"}
                    </p>
                    {product.price && quantity > 1 && (
                      <span className="text-sm font-medium text-[#162E93]">
                        Total: Rp {(product.price * quantity).toLocaleString("id-ID")}
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-xs text-gray-500">
                    Dirangkai fresh oleh florist Oursee.co · Bisa request kartu ucapan
                  </p>
                </div>

                <hr className="my-6 border-gray-200" />

                {/* Quantity Pill + Availability Note */}
                <div className="flex flex-wrap items-center gap-5">
                  <div className="inline-flex items-center rounded-full bg-[#f4f4f4] px-2 py-1.5">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={quantity <= 1}
                      className="w-9 h-9 rounded-full flex items-center justify-center text-gray-700 hover:bg-white disabled:opacity-35 transition-colors cursor-pointer"
                      aria-label="Kurangi jumlah"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-12 text-center text-sm font-bold text-gray-900">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => q + 1)}
                      className="w-9 h-9 rounded-full flex items-center justify-center text-gray-700 hover:bg-white transition-colors cursor-pointer"
                      aria-label="Tambah jumlah"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="text-xs leading-relaxed text-gray-600">
                    <p>
                      Tersedia untuk <span className="font-semibold text-[#162E93]">Same-Day &amp; Pre-Order</span>
                    </p>
                    <p className="text-gray-400">Surabaya &amp; sekitarnya</p>
                  </div>
                </div>

                {/* Side-by-Side Pill Action Buttons (matching reference) */}
                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <button
                    type="button"
                    onClick={() => addProductToCart(product, quantity, true)}
                    className="w-full py-3.5 px-6 rounded-full font-semibold text-sm text-white bg-[#162E93] hover:bg-[#102270] active:scale-[0.99] transition-all shadow-sm cursor-pointer"
                  >
                    Beli Sekarang
                  </button>
                  <button
                    type="button"
                    onClick={() => addProductToCart(product, quantity, false)}
                    className="w-full py-3.5 px-6 rounded-full font-semibold text-sm border-2 border-[#162E93] text-[#162E93] bg-white hover:bg-[#162E93] hover:text-white active:scale-[0.99] transition-all cursor-pointer"
                  >
                    Masukkan ke Keranjang
                  </button>
                </div>

                {/* Delivery & Consultation Info Box (matching reference bottom card) */}
                <div className="mt-7 rounded-2xl border border-gray-200 divide-y divide-gray-200 bg-white">
                  <div className="p-4 flex items-start gap-3.5">
                    <Truck className="w-5 h-5 text-[#162E93] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-bold text-gray-900">
                        Pengiriman &amp; Ambil di Toko
                      </p>
                      <p className="mt-0.5 text-xs text-gray-500 leading-relaxed">
                        Tersedia pengiriman area Surabaya atau ambil langsung di Karang Empat IX No.34, Surabaya.
                      </p>
                    </div>
                  </div>
                  <div className="p-4 flex items-start gap-3.5">
                    <MessageCircle className="w-5 h-5 text-[#162E93] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-bold text-gray-900">
                        Custom Warna &amp; Kartu Ucapan
                      </p>
                      <p className="mt-0.5 text-xs text-gray-500 leading-relaxed">
                        Ingin request warna bunga, wrapping, atau ucapan khusus?{" "}
                        <a
                          href={`https://wa.me/6285732286669?text=Halo%20Oursee,%20saya%20ingin%20tanya%20tentang%20produk%20${encodeURIComponent(product.name)}%20(Jumlah:%20${quantity})`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-semibold text-[#162E93] underline underline-offset-2 hover:opacity-80"
                        >
                          Chat via WhatsApp
                        </a>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Related Products */}
            {relatedProducts.length > 0 && (
              <section className="mt-16 pt-12 border-t border-gray-100">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl sm:text-2xl font-serif font-bold text-gray-900">
                    Produk Lainnya
                  </h2>
                  <Link
                    href="/all-products"
                    className="text-xs sm:text-sm font-semibold text-[#162E93] hover:underline"
                  >
                    Lihat semua →
                  </Link>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
                  {relatedProducts.map((item) => {
                    const img = item.images.find((i) => i.isMain) || item.images[0];
                    return (
                      <Link
                        key={item.id}
                        href={`/all-products/${item.id}`}
                        className="group rounded-2xl border border-[#e7eafd] bg-white p-3.5 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
                      >
                        <div className="relative aspect-square rounded-xl bg-[#f6f6f6] overflow-hidden">
                          {img && (
                            <Image
                              src={img.imageUrl}
                              alt={item.name}
                              fill
                              sizes="(max-width: 768px) 50vw, 260px"
                              className="object-contain p-3 transition-transform duration-300 group-hover:scale-105"
                            />
                          )}
                        </div>
                        <h3 className="mt-3 text-sm font-semibold text-gray-900 line-clamp-2 group-hover:text-[#162E93] transition-colors">
                          {item.name}
                        </h3>
                        <p className="mt-1.5 text-sm font-bold text-[#162E93]">
                          {item.price ? `Rp ${item.price.toLocaleString("id-ID")}` : "Hubungi kami"}
                        </p>
                      </Link>
                    );
                  })}
                </div>
              </section>
            )}
          </>
        )}
      </main>

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        onRemove={removeFromCart}
        onUpdateQty={updateCartQty}
      />
    </div>
  );
}
