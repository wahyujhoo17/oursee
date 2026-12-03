import { prisma } from "@/lib/prisma";
import {
  PaymentPageContent,
  type PaymentOrderDetails,
} from "@/components/PaymentPageContent";
import { notFound } from "next/navigation";
import { Suspense } from "react";

interface PaymentOrderPageProps {
  params: Promise<{ orderNumber: string }>;
}

export default async function PaymentOrderPage({
  params,
}: PaymentOrderPageProps) {
  const { orderNumber } = await params;
  const compactOrderNumber = orderNumber.match(/^ORD(\d{6})(\d{3})$/);
  const databaseOrderNumber = compactOrderNumber
    ? `ORD-${compactOrderNumber[1]}-${compactOrderNumber[2]}`
    : orderNumber;

  const order = await prisma.order.findUnique({
    where: { orderNumber: databaseOrderNumber },
    include: { customer: true },
  });

  if (!order) {
    notFound();
  }

  const paymentOrder: PaymentOrderDetails = {
    id: order.id,
    orderNumber: order.orderNumber,
    totalAmount: order.totalAmount,
    uniqueCode: order.uniqueCode,
    status: order.status,
    paymentStatus: order.paymentStatus,
    customerName: order.recipientName || order.customer.name,
    customerPhone: order.recipientPhone || order.customer.phone,
  };

  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#4169d8] via-[#688bed] to-[#446fd8] px-4">
          <p className="rounded-2xl bg-white px-6 py-4 text-sm font-semibold text-[#162E93] shadow-2xl">
            Memuat halaman pembayaran...
          </p>
        </main>
      }
    >
      <PaymentPageContent order={paymentOrder} />
    </Suspense>
  );
}
