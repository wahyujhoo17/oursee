"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import Lottie from "lottie-react";
import Navbar from "@/components/Navbar";
import loadingAnimation from "@/public/assets/loading.json";

interface Product {
  id: string;
  name: string;
  price: number | null;
  images: { id: string; imageUrl: string; isMain: boolean }[];
  categories: { category: { name: string; slug: string } }[];
}

const occasions = [
  { slug: "anniversary", name: "Anniversary", description: "Rayakan kisah cinta dengan bunga yang penuh makna." },
  { slug: "birthday", name: "Birthday", description: "Kejutkan orang tersayang di hari istimewanya." },
  { slug: "graduation", name: "Graduation", description: "Beri ucapan selamat dengan rangkaian bunga terbaik." },
  { slug: "wedding", name: "Wedding", description: "Lengkapi momen pernikahan yang tak terlupakan." },
  { slug: "valentine-s-series", name: "Valentine's Series", description: "Ungkapkan rasa sayang dengan pilihan bunga romantis." },
  { slug: "mothers-day", name: "Mothers Day", description: "Sampaikan cinta dan terima kasih untuk ibu." },
  { slug: "sympathy", name: "Sympathy", description: "Hadirkan bunga sebagai ungkapan kepedulian." },
  { slug: "grand-opening", name: "Grand Opening", description: "Sambut pembukaan spesial dengan bunga yang berkesan." },
];

export default function OccasionsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const selectedSlug = new URLSearchParams(typeof window !== "undefined" ? window.location.search : "").get("occasion");

  useEffect(() => {
    fetch("/api/products?limit=1000")
      .then((response) => response.json())
      .then((data) => setProducts(data.data || data))
      .catch((error) => console.error("Error fetching occasion products:", error))
      .finally(() => setLoading(false));
  }, []);

  const visibleOccasions = useMemo(
    () => (selectedSlug ? occasions.filter((occasion) => occasion.slug === selectedSlug) : occasions),
    [selectedSlug],
  );

  return (
    <div className="min-h-screen bg-white text-gray-900">
      <Navbar />
      <main className="mx-auto max-w-7xl px-6 pb-20 pt-24">
        <div className="mb-12 text-center">
          <h1 className="text-4xl font-serif font-bold tracking-wide md:text-6xl">
            Flower by <span className="font-citadel italic font-normal text-[#162E93]">Occasions</span>
          </h1>
          <p className="mt-4 text-gray-500">Temukan rangkaian bunga untuk setiap momen spesial Anda.</p>
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><div className="h-32 w-32"><Lottie animationData={loadingAnimation} loop /></div></div>
        ) : (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {visibleOccasions.map((occasion) => {
              const occasionProducts = products.filter((product) =>
                product.categories.some((item) => item.category.slug === occasion.slug),
              );
              const product = occasionProducts[0];
              const image = product?.images.find((item) => item.isMain) || product?.images[0];

              return (
                <a key={occasion.slug} href={`/all-products?category=${occasion.slug}`} className="group overflow-hidden rounded-2xl border border-[#e7eafd] bg-white transition hover:-translate-y-1 hover:shadow-xl">
                  <div className="flex h-56 items-center justify-center bg-[#f5f6ff]">
                    {image ? <Image src={image.imageUrl} alt={occasion.name} width={500} height={350} className="h-full w-full object-contain transition duration-300 group-hover:scale-105" /> : <span className="font-serif text-2xl text-[#162E93]">{occasion.name}</span>}
                  </div>
                  <div className="p-5">
                    <h2 className="text-xl font-semibold">{occasion.name}</h2>
                    <p className="mt-2 text-sm leading-6 text-gray-500">{occasion.description}</p>
                    <p className="mt-4 text-sm font-semibold text-[#162E93]">{occasionProducts.length} produk · Lihat koleksi</p>
                  </div>
                </a>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
