import { notFound } from "next/navigation";

import { OrderDetails } from "@/src/features/orders/components/OrderDetails";

interface OrderDetailsPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function OrderDetailsPage({
  params,
}: OrderDetailsPageProps) {
  const { id } = await params;
  const orderId = Number(id);

  if (!Number.isInteger(orderId) || orderId <= 0) {
    notFound();
  }

  return (
    <main className="mx-auto min-h-screen w-full max-w-5xl px-4 py-8 sm:px-6 lg:py-12">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground">جزئیات سفارش</h1>

        <p className="mt-2 text-sm text-muted-foreground">
          اطلاعات سفارش، کالاها و وضعیت ارسال را مشاهده کن.
        </p>
      </div>

      <OrderDetails orderId={orderId} />
    </main>
  );
}
