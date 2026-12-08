import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { ProductCarousel } from "./ProductCarousel";

export function ProductSection() {
  return (
    <section
      id="products"
      className="mx-auto max-w-7xl px-3 py-10 sm:px-5 sm:py-14 lg:px-8"
    >
      <div className="mb-6 flex items-end justify-between gap-4 sm:mb-8">
        <div className="min-w-0">
          <h2 className="text-xl font-bold text-foreground sm:text-2xl">
            جدیدترین محصولات
          </h2>

          <p className="mt-2 text-xs leading-6 text-muted-foreground sm:text-sm">
            تازه‌ترین محصولات فروشگاه را مشاهده کنید.
          </p>
        </div>

        <Link
          href="/products"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-surface sm:px-4 sm:text-sm"
        >
          مشاهده همه
          <ArrowLeft size={16} />
        </Link>
      </div>

      <ProductCarousel
        params={{
          sortBy: "createdAt",
          sortOrder: "desc",
        }}
      />
    </section>
  );
}
