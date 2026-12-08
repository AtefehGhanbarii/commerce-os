import { AddressList } from "@/src/features/addresses/components/AddressList";

export default function AddressesPage() {
  return (
    <main className="mx-auto min-h-screen w-full max-w-5xl px-4 py-8 sm:px-6 lg:py-12">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-zinc-900">دفترچه آدرس</h1>

        <p className="mt-2 text-sm text-zinc-500">
          آدرس‌های ارسال سفارش‌هایت را مدیریت کن.
        </p>
      </div>

      <AddressList />
    </main>
  );
}
