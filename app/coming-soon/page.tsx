"use client";

import { Flower2, Home } from "lucide-react";

export default function ComingSoonPage() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-white p-4">
      <div className="absolute left-10 top-10 animate-pulse text-blue-200 opacity-40">
        <Flower2 size={80} />
      </div>
      <div className="absolute bottom-20 right-16 animate-pulse text-blue-300 opacity-40" style={{ animationDelay: "1s" }}>
        <Flower2 size={60} />
      </div>
      <div className="absolute right-32 top-40 animate-pulse text-slate-300 opacity-30" style={{ animationDelay: "2s" }}>
        <Flower2 size={50} />
      </div>
      <div className="absolute bottom-40 left-20 animate-pulse text-blue-400 opacity-40" style={{ animationDelay: "1.5s" }}>
        <Flower2 size={70} />
      </div>

      <main className="relative z-10 w-full max-w-2xl text-center">
        <div className="relative mb-8 inline-block">
          <h1 className="bg-gradient-to-r from-blue-400 via-blue-500 to-blue-600 bg-clip-text text-8xl font-bold text-transparent md:text-9xl">
            Soon
          </h1>
          <div className="absolute -right-8 -top-8 animate-bounce text-blue-400">
            <Flower2 size={60} fill="currentColor" />
          </div>
        </div>

        <div className="mb-8">
          <h2 className="mb-4 text-3xl font-bold text-slate-900 md:text-4xl">Halaman Ini Segera Hadir</h2>
          <p className="mb-2 text-lg text-slate-700">Kami sedang menyiapkan sesuatu yang spesial untuk Anda.</p>
          <p className="text-slate-600">Silakan kembali lagi nanti untuk melihat koleksi dan cerita terbaru dari Oursee.</p>
        </div>

        <div className="mb-8 flex justify-center gap-4">
          <Flower2 className="text-blue-400" size={32} fill="currentColor" />
          <Flower2 className="text-blue-500" size={32} fill="currentColor" />
          <Flower2 className="text-white" size={32} fill="currentColor" />
          <Flower2 className="text-blue-400" size={32} fill="currentColor" />
          <Flower2 className="text-blue-500" size={32} fill="currentColor" />
        </div>

        <a
          href="/"
          className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-600 via-blue-500 to-blue-600 px-8 py-3 font-semibold text-white shadow-md transition-all duration-300 hover:scale-105 hover:shadow-xl"
        >
          <Home size={20} />
          Ke Halaman Utama
          <Flower2 size={20} className="transition-transform group-hover:rotate-12" />
        </a>

        <p className="mt-12 text-sm italic text-slate-600">"Setiap bunga adalah jiwa yang mekar di alam" - Nantikan halaman spesial kami</p>
      </main>
    </div>
  );
}
