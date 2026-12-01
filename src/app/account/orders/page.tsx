import { OrderList } from "@/src/features/orders/components/OrderList";

export default function OrdersPage() {
  return (
    <main className="mx-auto min-h-screen w-full max-w-5xl px-4 py-8 sm:px-6 lg:py-12">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground">سفارش‌های من</h1>

        <p className="mt-2 text-sm text-muted-foreground">
          سفارش‌های ثبت‌شده و وضعیت آن‌ها را مشاهده کن.
        </p>
      </div>

      <OrderList />
    </main>
  );
}
