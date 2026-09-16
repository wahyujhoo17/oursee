"use client";

import { Mail, MapPin, Phone } from "lucide-react";
import Navbar from "@/components/Navbar";

const whatsappUrl = "https://wa.me/6285732286669?text=Halo%20Oursee.co,%20saya%20ingin%20berkonsultasi%20tentang%20bunga.";

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-white text-gray-900">
      <Navbar />
      <main className="mx-auto max-w-7xl px-6 pb-20 pt-24">
        <header className="mb-12 text-center">
          <h1 className="text-4xl font-serif font-bold tracking-wide text-black md:text-6xl">
            Get in <span className="font-citadel font-normal italic" style={{ color: "#162E93" }}>touch</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-gray-500">
            Ceritakan bunga impian Anda. Kami siap membantu menciptakan rangkaian yang personal untuk setiap momen berharga.
          </p>
        </header>

        <section className="grid gap-4 md:grid-cols-3">
          {[
            { icon: <Mail size={18} />, label: "Email", value: "oursee.studio@gmail.com", href: "mailto:oursee.studio@gmail.com" },
            { icon: <Phone size={18} />, label: "Phone", value: "+62 857-3228-6669", href: "tel:+6285732286669" },
            { icon: <MapPin size={18} />, label: "Address", value: "Karang Empat IX No.34, Surabaya" },
          ].map((item) => (
            <div key={item.label} className="flex items-center gap-4 rounded-2xl border border-[#e7eafd] bg-white px-5 py-4 shadow-sm">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#e7eafd]" style={{ color: "#162E93" }}>{item.icon}</div>
              <div>
                <p className="text-xs text-gray-400">{item.label}</p>
                {item.href ? <a href={item.href} className="text-sm font-medium hover:underline" style={{ color: "#162E93" }}>{item.value}</a> : <p className="text-sm font-medium text-gray-700">{item.value}</p>}
              </div>
            </div>
          ))}
        </section>

        <section className="mt-10 grid gap-8 lg:grid-cols-5">
          <div className="rounded-3xl border border-[#e7eafd] bg-white p-6 shadow-sm md:p-8 lg:col-span-2">
            <h2 className="text-2xl font-serif font-bold">Kirim pesan kepada kami</h2>
            <p className="mt-2 text-sm text-gray-500">Isi detail singkat dan lanjutkan percakapan melalui WhatsApp.</p>
            <div className="mt-6 grid gap-4">
              <input type="text" placeholder="Nama lengkap" className="rounded-xl border border-[#e7eafd] bg-[#f8f9ff] px-4 py-3 text-sm outline-none focus:border-[#162E93]" />
              <input type="email" placeholder="Email" className="rounded-xl border border-[#e7eafd] bg-[#f8f9ff] px-4 py-3 text-sm outline-none focus:border-[#162E93]" />
              <textarea rows={6} placeholder="Pesan Anda" className="rounded-xl border border-[#e7eafd] bg-[#f8f9ff] px-4 py-3 text-sm outline-none focus:border-[#162E93]" />
            </div>
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex w-full items-center justify-center rounded-full px-6 py-3.5 text-sm font-semibold text-white transition hover:opacity-85" style={{ backgroundColor: "#162E93" }}>
              Kirim melalui WhatsApp
            </a>
          </div>

          <div className="overflow-hidden rounded-3xl border border-[#e7eafd] bg-white shadow-sm lg:col-span-3">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3960.3123456789!2d112.7500!3d-7.2500!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2dd7f9c123456789%3A0xabcdef123456789!2sKarang%20Empat%20IX%20No.34%2C%20Surabaya!5e0!3m2!1sid!2sid!4v1700000000000"
              title="Lokasi Oursee.co" width="100%" height="100%" className="min-h-[420px] w-full" style={{ border: 0 }} allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </section>
      </main>
    </div>
  );
}
