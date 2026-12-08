import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";

import { ProductCarousel } from "./ProductCarousel";

export function FeaturedProductSection() {
  return (
    <section className="border-y border-border bg-surface">
      <div className="mx-auto max-w-7xl px-3 py-10 sm:px-5 sm:py-14 lg:px-8">
        <div className="mb-6 flex items-end justify-between gap-4 sm:mb-8">
          <div className="min-w-0">
            <div className="mb-2 flex items-center gap-2">
              <Sparkles size={18} className="text-foreground" />

              <span className="text-xs font-semibold text-muted-foreground">
                انتخاب‌های ویژه فروشگاه
              </span>
            </div>

            <h2 className="text-xl font-bold text-foreground sm:text-2xl">
              پیشنهادهای ویژه
            </h2>

            <p className="mt-2 text-xs leading-6 text-muted-foreground sm:text-sm">
              محصولاتی که برای شما انتخاب کرده‌ایم.
            </p>
          </div>

          <Link
            href="/products"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-secondary sm:px-4 sm:text-sm"
          >
            مشاهده همه
            <ArrowLeft size={16} />
          </Link>
        </div>

        <ProductCarousel
          params={{
            isFeatured: true,
            sortBy: "createdAt",
            sortOrder: "desc",
          }}
        />
      </div>
    </section>
  );
}
