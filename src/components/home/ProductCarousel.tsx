"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { useProducts } from "@/src/features/products/hooks/useProducts";
import { ProductCard } from "@/src/features/products/components/ProductCard";
import type { GetProductsParams } from "@/src/features/products/types/product.types";

interface ProductCarouselProps {
  params?: GetProductsParams;
}

export function ProductCarousel({ params = {} }: ProductCarouselProps) {
  const carouselRef = useRef<HTMLDivElement>(null);

  const { data, isPending, isError, refetch } = useProducts({
    page: 1,
    limit: 10,
    ...params,
  });

  const scroll = (direction: "next" | "previous") => {
    const container = carouselRef.current;

    if (!container) return;

    const firstCard = container.firstElementChild;
    const cardWidth = firstCard?.getBoundingClientRect().width ?? 280;

    container.scrollBy({
      left: direction === "next" ? -(cardWidth + 16) : cardWidth + 16,
      behavior: "smooth",
    });
  };

  if (isPending) {
    return (
      <div className="flex gap-4 overflow-hidden">
        {Array.from({ length: 5 }).map((_, index) => (
          <div
            key={index}
            className="h-[380px] w-[72%] shrink-0 animate-pulse rounded-2xl border border-border bg-surface sm:w-[42%] md:w-[31%] lg:w-[23%]"
          />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-2xl border border-border bg-surface p-8 text-center">
        <p className="font-semibold text-foreground">
          دریافت محصولات با مشکل مواجه شد.
        </p>

        <button
          type="button"
          onClick={() => refetch()}
          className="mt-4 rounded-lg bg-primary px-5 py-2.5 text-sm text-primary-foreground hover:bg-primary-hover"
        >
          تلاش مجدد
        </button>
      </div>
    );
  }

  const products = data.data;

  if (products.length === 0) {
    return (
      <div className="rounded-2xl border border-border bg-surface p-10 text-center text-sm text-muted-foreground">
        محصولی برای نمایش وجود ندارد.
      </div>
    );
  }

  return (
    <div>
      <div
        ref={carouselRef}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {products.map((product) => (
          <div
            key={product.id}
            className="w-[72%] shrink-0 snap-start sm:w-[42%] md:w-[31%] lg:w-[23%]"
          >
            <ProductCard product={product} />
          </div>
        ))}
      </div>

      <div className="mt-4 flex justify-center gap-2 sm:justify-end">
        <button
          type="button"
          onClick={() => scroll("previous")}
          aria-label="محصولات قبلی"
          className="flex size-10 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-surface"
        >
          <ChevronRight size={20} />
        </button>

        <button
          type="button"
          onClick={() => scroll("next")}
          aria-label="محصولات بعدی"
          className="flex size-10 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-surface"
        >
          <ChevronLeft size={20} />
        </button>
      </div>
    </div>
  );
}
