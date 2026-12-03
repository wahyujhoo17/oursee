"use client";

import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { QRCode } from "antd";
import { generateDynamicQris } from "@/lib/qris";

const paymentStatusInfo = {
  PENDING: {
    label: "Menunggu Pembayaran",
    className: "bg-amber-50 text-amber-600",
    title: "Menunggu konfirmasi pembayaran",
    description: "Silakan selesaikan pembayaran dan kirim bukti transfer kepada admin.",
  },
  PAID: {
    label: "Pembayaran Lunas",
    className: "bg-green-50 text-green-700",
    title: "Pembayaran telah dikonfirmasi",
    description: "Terima kasih, pembayaran Anda sudah kami terima.",
  },
  REFUNDED: {
    label: "Dana Dikembalikan",
    className: "bg-slate-100 text-slate-600",
    title: "Pembayaran telah dikembalikan",
    description: "Silakan hubungi admin jika Anda membutuhkan informasi lebih lanjut.",
  },
};

type PaymentStatus = keyof typeof paymentStatusInfo;

export interface PaymentOrderDetails {
  id: string;
  orderNumber: string;
  totalAmount: number;
  uniqueCode: number;
  status: string;
  paymentStatus: string;
  customerName: string;
  customerPhone: string;
}

const toPaymentStatus = (status?: string): PaymentStatus => {
  if (status === "PAID" || status === "REFUNDED") {
    return status;
  }

  return "PENDING";
};

export function PaymentPageContent({
  order,
}: {
  order?: PaymentOrderDetails;
}) {
  const searchParams = useSearchParams();

  const uniqueCode = order?.uniqueCode ?? Number(searchParams.get("uniqueCode") || 0);
  const amount = order
    ? Math.max(order.totalAmount - uniqueCode, 0)
    : Number(searchParams.get("amount") || 0);

  const uniqueCodeLabel = String(uniqueCode).padStart(3, "0");

  const orderRef = order?.orderNumber ?? searchParams.get("orderRef") ?? "AUTO";
  const orderStatus = order?.status ?? searchParams.get("status") ?? "PENDING";
  const orderId = order?.id ?? searchParams.get("orderId");

  const customerName = order?.customerName ?? searchParams.get("name") ?? "Pelanggan";
  const customerPhone = order?.customerPhone ?? searchParams.get("phone") ?? "-";
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>(() =>
    toPaymentStatus(order?.paymentStatus),
  );
  const [paymentStatusError, setPaymentStatusError] = useState(false);

  const totalWithCode = useMemo(
    () => amount + uniqueCode,
    [amount, uniqueCode]
  );

  const qrisContainerRef = useRef<HTMLDivElement>(null);

  const dynamicQrisPayload = useMemo(() => {
    const staticQris = process.env.NEXT_PUBLIC_QRIS_STATIC?.trim();
    if (!staticQris || totalWithCode <= 0) {
      return null;
    }
    try {
      return generateDynamicQris(staticQris, totalWithCode);
    } catch (err) {
      console.error("Gagal membuat QRIS dinamis:", err);
      return null;
    }
  }, [totalWithCode]);

  const downloadDynamicQris = () => {
    const canvas = qrisContainerRef.current?.querySelector("canvas");
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.download = `QRIS-Oursee-${orderRef}.png`;
    link.href = url;
    link.click();
  };

  const formatCurrency = (value: number) => {
    return `Rp ${value.toLocaleString("id-ID")}`;
  };

  const whatsappConfirmationUrl = `https://wa.me/6285732286669?text=${encodeURIComponent(
    `Halo Oursee, saya sudah melakukan transfer.\n\nKode transaksi: ${orderRef}\nTotal pembayaran: ${formatCurrency(totalWithCode)}\n\nSaya lampirkan bukti transfer.`,
  )}`;
  const currentPaymentStatus = paymentStatusInfo[paymentStatus];

  useEffect(() => {
    if (!orderId || paymentStatus === "PAID" || paymentStatus === "REFUNDED") {
      return;
    }

    let isMounted = true;

    const refreshPaymentStatus = async () => {
      try {
        const response = await fetch(
          `/api/orders/${orderId}/payment-status`,
          { cache: "no-store" },
        );

        if (!response.ok) {
          throw new Error("Failed to fetch payment status");
        }

        const data: { paymentStatus?: string } = await response.json();

        if (
          isMounted &&
          (data.paymentStatus === "PENDING" ||
            data.paymentStatus === "PAID" ||
            data.paymentStatus === "REFUNDED")
        ) {
          setPaymentStatus(data.paymentStatus);
          setPaymentStatusError(false);
        }
      } catch (error) {
        console.error("Error refreshing payment status:", error);

        if (isMounted) {
          setPaymentStatusError(true);
        }
      }
    };

    void refreshPaymentStatus();
    const intervalId = window.setInterval(refreshPaymentStatus, 5_000);

    return () => {
      isMounted = false;
      window.clearInterval(intervalId);
    };
  }, [orderId, paymentStatus]);

  const copyText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      alert("Nomor rekening berhasil disalin");
    } catch {
      alert("Gagal menyalin nomor rekening");
    }
  };

  return (
    <main className="relative min-h-screen overflow-x-hidden bg-gradient-to-br from-[#4169d8] via-[#688bed] to-[#446fd8] px-3 py-4 sm:px-4 sm:py-8 md:px-8 md:py-12">
      {/* Background Decoration */}
      <div className="pointer-events-none absolute -left-32 top-20 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
      <div className="pointer-events-none absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-white/10 blur-3xl" />

      <section className="relative mx-auto w-full max-w-6xl overflow-hidden rounded-2xl bg-[#f8f9ff] shadow-[0_30px_80px_rgba(13,38,105,0.25)] sm:rounded-[28px]">
        {/* ========================= */}
        {/* Progress */}
        {/* ========================= */}

        <div className="border-b border-[#e8ebf6] bg-white px-3 py-5 sm:px-6 sm:py-7 md:px-12">
          <div className="mx-auto flex max-w-xl items-center">
            {/* Order */}
            <div className="flex min-w-0 flex-1 items-center">
              <div className="flex flex-col items-center">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#516fea] text-xs font-bold text-white shadow-md">
                  âœ“
                </div>

                <span className="mt-2 text-[10px] font-semibold text-[#162E93] sm:text-xs">
                  Pesanan
                </span>
              </div>

              <div className="mx-1 mb-5 h-[2px] flex-1 bg-[#516fea] sm:mx-3" />
            </div>

            {/* Payment */}
            <div className="flex min-w-0 flex-1 items-center">
              <div className="flex flex-col items-center">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#516fea] text-xs font-bold text-white shadow-[0_0_0_5px_rgba(81,111,234,0.15)]">
                  2
                </div>

                <span className="mt-2 text-[10px] font-bold text-[#162E93] sm:text-xs">
                  Pembayaran
                </span>
              </div>

              <div className="mx-1 mb-5 h-[2px] flex-1 bg-[#d7dced] sm:mx-3" />
            </div>

            {/* Finish */}
            <div className="flex flex-col items-center">
              <div className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#d7dced] bg-white text-xs font-semibold text-slate-400">
                3
              </div>

              <span className="mt-2 text-[10px] font-medium text-slate-400 sm:text-xs">
                Selesai
              </span>
            </div>
          </div>
        </div>

        {/* ========================= */}
        {/* Content */}
        {/* ========================= */}

        <div className="grid gap-5 p-3 sm:p-5 md:gap-6 md:p-8 lg:grid-cols-[1.25fr_0.75fr] lg:p-10">
          {/* ================================= */}
          {/* LEFT */}
          {/* ================================= */}

          <div className="space-y-5">
            {/* Order Information */}

            <div className="rounded-2xl bg-white p-5 shadow-[0_4px_20px_rgba(30,55,120,0.06)] md:p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#516fea]">
                    Pembayaran Pesanan
                  </p>

                  <h1 className="mt-2 text-2xl font-bold text-[#18223c]">
                    Detail Pembayaran
                  </h1>

                  <p className="mt-1 text-sm text-slate-500">
                    Silakan selesaikan pembayaran sesuai nominal tagihan.
                  </p>
                </div>

                <div className="flex w-fit flex-wrap gap-2 sm:justify-end">
                  <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-slate-600">
                    {orderStatus}
                  </span>

                  <span
                    className={`rounded-full px-3 py-1.5 text-xs font-bold uppercase tracking-wider ${currentPaymentStatus.className}`}
                  >
                    {currentPaymentStatus.label}
                  </span>
                </div>
              </div>

              {/* Customer / Order */}

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-[#edf0f8] bg-[#fafbff] p-4">
                  <p className="text-xs font-medium text-slate-400">
                    Nomor Pesanan
                  </p>

                  <p className="mt-1 break-words font-bold text-[#18223c]">
                    #{orderRef}
                  </p>
                </div>

                <div className="rounded-xl border border-[#edf0f8] bg-[#fafbff] p-4">
                  <p className="text-xs font-medium text-slate-400">
                    Nama Pelanggan
                  </p>

                  <p className="mt-1 break-words font-bold text-[#18223c]">
                    {customerName}
                  </p>
                </div>

                <div className="rounded-xl border border-[#edf0f8] bg-[#fafbff] p-4 sm:col-span-2">
                  <p className="text-xs font-medium text-slate-400">
                    Nomor Telepon
                  </p>

                  <p className="mt-1 break-all font-semibold text-[#18223c]">
                    {customerPhone}
                  </p>
                </div>
              </div>

              <div
                className={`mt-4 rounded-xl px-4 py-3 ${currentPaymentStatus.className}`}
                role="status"
              >
                <p className="text-sm font-bold">{currentPaymentStatus.title}</p>
                <p className="mt-1 text-xs leading-relaxed">
                  {currentPaymentStatus.description}
                </p>
              </div>

              {paymentStatusError && (
                <p className="mt-3 text-xs text-slate-400">
                  Status pembayaran belum dapat diperbarui secara otomatis.
                </p>
              )}
            </div>

            {/* Order Summary */}

            <div className="rounded-2xl bg-white p-5 shadow-[0_4px_20px_rgba(30,55,120,0.06)] md:p-6">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-base font-bold text-[#18223c]">
                  Ringkasan Pesanan
                </h2>

                <span className="text-xs font-medium text-slate-400">
                  #{orderRef}
                </span>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">
                    Subtotal
                  </span>

                  <span className="font-semibold text-[#18223c]">
                    {formatCurrency(amount)}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-500">
                    Kode unik
                  </span>

                  <span className="font-semibold text-[#516fea]">
                    + {uniqueCodeLabel}
                  </span>
                </div>

                <div className="my-4 border-t border-dashed border-slate-200" />

                <div className="rounded-xl bg-[#f7f9ff] px-4 py-3 sm:flex sm:items-end sm:justify-between sm:gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#18223c]">
                      Total Pembayaran
                    </p>

                    <p className="mt-1 text-xs leading-relaxed text-slate-400">
                      Transfer sesuai nominal hingga 3 digit terakhir
                    </p>
                  </div>

                  <p className="mt-2 shrink-0 text-xl font-black text-[#162E93] sm:mt-0 sm:text-right md:text-2xl">
                    {formatCurrency(totalWithCode)}
                  </p>
                </div>
              </div>
            </div>

            {/* Bank Transfer */}

            <div className="rounded-2xl bg-white p-5 shadow-[0_4px_20px_rgba(30,55,120,0.06)] md:p-6">
              <div>
                <h2 className="text-base font-bold text-[#18223c]">
                  Transfer Bank
                </h2>

                <p className="mt-1 text-xs text-slate-400">
                  Alternatif pembayaran selain QRIS
                </p>
              </div>

              <div className="mt-5 grid gap-3 md:grid-cols-2">
                {/* BCA */}

                <div className="group rounded-xl border border-[#e6eaf6] bg-[#fafbff] p-4 transition hover:border-[#516fea] hover:bg-white">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <span className="rounded-md bg-blue-50 px-2 py-1 text-[10px] font-bold text-blue-700">
                        BCA
                      </span>

                      <p className="mt-3 text-lg font-bold tracking-wide text-[#18223c]">
                        3251609134
                      </p>

                      <p className="mt-1 text-xs font-medium text-slate-500">
                        a.n. Lathafanny Tsamara
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => copyText("3251609134")}
                      className="rounded-lg border border-[#d9def2] bg-white px-3 py-2 text-xs font-bold text-[#516fea] transition hover:border-[#516fea] hover:bg-[#516fea] hover:text-white"
                    >
                      Salin
                    </button>
                  </div>
                </div>

                {/* SeaBank */}

                <div className="group rounded-xl border border-[#e6eaf6] bg-[#fafbff] p-4 transition hover:border-[#516fea] hover:bg-white">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <span className="rounded-md bg-orange-50 px-2 py-1 text-[10px] font-bold text-orange-600">
                        SeaBank
                      </span>

                      <p className="mt-3 text-lg font-bold tracking-wide text-[#18223c]">
                        901643060605
                      </p>

                      <p className="mt-1 text-xs font-medium text-slate-500">
                        a.n. Lathafanny Tsamara
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => copyText("901643060605")}
                      className="rounded-lg border border-[#d9def2] bg-white px-3 py-2 text-xs font-bold text-[#516fea] transition hover:border-[#516fea] hover:bg-[#516fea] hover:text-white"
                    >
                      Salin
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Note */}

            <div className="rounded-2xl border border-[#dce5ff] bg-[#eef3ff] p-5">
              <div className="flex gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#516fea] text-sm font-bold text-white">
                  i
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-[#162E93]">
                    Informasi pembayaran
                  </p>

                  <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#506083]">
                    <li>
                      â€¢ Pastikan nominal transfer sesuai dengan total pembayaran.
                    </li>

                    <li>
                      â€¢ Nominal pembayaran sudah termasuk kode unik{" "}
                      <strong>{uniqueCodeLabel}</strong>.
                    </li>

                    <li>
                      â€¢ Kirim bukti pembayaran melalui WhatsApp setelah transfer.
                    </li>
                  </ul>

                  <a
                    href={whatsappConfirmationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 flex w-full items-center justify-center rounded-lg bg-[#25D366] px-4 py-2.5 text-center text-xs font-bold text-white transition hover:bg-[#1fb65a] sm:inline-flex sm:w-auto"
                  >
                    Konfirmasi pembayaran via WhatsApp
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* ================================= */}
          {/* RIGHT - QRIS ONLY */}
          {/* ================================= */}

          <aside className="h-fit rounded-2xl bg-white p-5 shadow-[0_4px_20px_rgba(30,55,120,0.06)] md:p-6 lg:sticky lg:top-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#516fea]">
                QRIS
              </p>

              <h2 className="mt-1 text-xl font-bold text-[#18223c]">
                Scan untuk bayar
              </h2>

              <p className="mt-1 text-sm leading-relaxed text-slate-400">
                Gunakan aplikasi mobile banking atau e-wallet yang mendukung
                pembayaran QRIS.
              </p>
            </div>

            {/* QRIS */}

            <div className="mt-6 rounded-2xl border border-[#e8ebf6] bg-[#fafbff] p-5">
              <div
                ref={qrisContainerRef}
                className="flex flex-col items-center justify-center rounded-2xl bg-white p-4 shadow-sm"
              >
                {dynamicQrisPayload ? (
                  <QRCode
                    value={dynamicQrisPayload}
                    size={260}
                    bordered={false}
                    errorLevel="M"
                    color="#18223c"
                    bgColor="#ffffff"
                  />
                ) : (
                  <Image
                    src="/qris.jpeg"
                    alt="QRIS pembayaran Oursee"
                    width={500}
                    height={500}
                    priority
                    className="mx-auto aspect-square h-auto w-full max-w-[310px] object-contain"
                  />
                )}
              </div>

              <div className="mt-5 text-center">
                <p className="text-xs text-slate-400">
                  Total pembayaran
                </p>

                <p className="mt-1 text-2xl font-black text-[#162E93]">
                  {formatCurrency(totalWithCode)}
                </p>

                <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                  <div className="inline-flex items-center gap-2 rounded-full bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-700">
                    <span className="h-2 w-2 rounded-full bg-green-500" />
                    {dynamicQrisPayload ? "QRIS Dinamis (Nominal Otomatis)" : "QRIS Aktif"}
                  </div>
                  {dynamicQrisPayload && (
                    <button
                      type="button"
                      onClick={downloadDynamicQris}
                      className="rounded-full border border-[#d9def2] bg-white px-3 py-1.5 text-xs font-semibold text-[#162E93] transition hover:bg-[#162E93] hover:text-white cursor-pointer"
                    >
                      Simpan QRIS
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Instructions */}

            <div className="mt-5 border-t border-slate-100 pt-5">
              <p className="text-sm font-bold text-[#18223c]">
                Cara pembayaran
              </p>

              <div className="mt-4 space-y-4">
                <div className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#edf1ff] text-[11px] font-bold text-[#516fea]">
                    1
                  </span>

                  <p className="text-xs leading-relaxed text-slate-500">
                    Buka aplikasi mobile banking atau e-wallet.
                  </p>
                </div>

                <div className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#edf1ff] text-[11px] font-bold text-[#516fea]">
                    2
                  </span>

                  <p className="text-xs leading-relaxed text-slate-500">
                    Pilih menu scan QR atau QRIS.
                  </p>
                </div>

                <div className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#edf1ff] text-[11px] font-bold text-[#516fea]">
                    3
                  </span>

                  <p className="text-xs leading-relaxed text-slate-500">
                    Scan QRIS di atas dan selesaikan pembayaran.
                  </p>
                </div>

                <div className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#edf1ff] text-[11px] font-bold text-[#516fea]">
                    4
                  </span>

                  <p className="text-xs leading-relaxed text-slate-500">
                    Kirim bukti pembayaran ke WhatsApp kami.
                  </p>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}
