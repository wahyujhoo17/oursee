"use client";

import { Suspense } from "react";
import { PaymentPageContent } from "@/components/PaymentPageContent";

export default function PaymentPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#4169d8] via-[#688bed] to-[#446fd8] px-4">
          <div className="rounded-2xl bg-white px-10 py-8 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-[#516fea] border-t-transparent" />
              <p className="text-sm font-semibold text-[#162E93]">
                Memuat halaman pembayaran...
              </p>
            </div>
          </div>
        </main>
      }
    >
      <PaymentPageContent />
    </Suspense>
  );
}
