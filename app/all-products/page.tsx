"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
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
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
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

  const addToCart = (e: React.MouseEvent, product: Product) => {
    e.stopPropagation();
    const mainImage = product.images.find((img) => img.isMain) || product.images[0];
    setCartItems((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) {
        return prev.map((i) => (i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          price: product.price,
          imageUrl: mainImage?.imageUrl ?? "",
          quantity: 1,
        },
      ];
    });
    toast.success(`${product.name} ditambahkan ke keranjang`, {
      action: {
        label: "Lihat Keranjang",
        onClick: () => setIsCartOpen(true),
      },
    });
  };

  const removeFromCart = (id: string) => {
    setCartItems((prev) => prev.filter((i) => i.id !== id));
  };

  const updateCartQty = (id: string, qty: number) => {
    setCartItems((prev) => prev.map((i) => (i.id === id ? { ...i, quantity: qty } : i)));
  };

  const handleImageLoad = (id: string) => {
    setLoadingImages((prev) => ({ ...prev, [id]: false }));
  };

  const handleImageLoadStart = (id: string) => {
    setLoadingImages((prev) => ({ ...prev, [id]: true }));
  };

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
                      onClick={() => router.push(`/all-products/${item.id}`)}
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
    </div>
  );
}
