"use client";

import { useProducts } from "../hooks/useProducts";
import { ProductCard } from "./ProductCard";
import { Pagination } from "./Pagination";

import type { GetProductsParams } from "../types/product.types";

type ProductListProps = {
  params?: GetProductsParams;
  page: number;
  onPageChange: (page: number) => void;
};

export function ProductList({
  params = {},
  page,
  onPageChange,
}: ProductListProps) {
  const { data, isPending, isError, refetch, isFetching } = useProducts({
    ...params,
    page,
    limit: 12,
  });

  if (isPending) {
    return (
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="h-80 animate-pulse rounded-2xl border border-border bg-surface"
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

        <p className="mt-2 text-sm text-muted-foreground">
          لطفاً مجدداً تلاش کنید.
        </p>

        <button
          type="button"
          onClick={() => refetch()}
          className="mt-5 rounded-lg bg-primary px-5 py-2.5 text-sm text-primary-foreground transition-colors hover:bg-primary-hover"
        >
          تلاش مجدد
        </button>
      </div>
    );
  }

  const products = data.data;
  const pagination = data.pagination;

  if (products.length === 0) {
    return (
      <div className="rounded-2xl border border-border bg-surface px-4 py-16 text-center">
        <p className="font-semibold text-foreground">محصولی پیدا نشد.</p>

        <p className="mt-2 text-sm text-muted-foreground">
          عبارت جست‌وجو یا فیلترهای انتخاب‌شده را تغییر دهید.
        </p>
      </div>
    );
  }

  return (
    <div>
      {/* Results Information */}
      <div className="mb-4 flex items-center justify-between">
        <p className="text-xs text-muted-foreground">
          {new Intl.NumberFormat("fa-IR").format(pagination.total)} محصول
        </p>

        {isFetching && (
          <span className="text-xs text-muted-foreground">
            در حال به‌روزرسانی...
          </span>
        )}
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      {/* Pagination */}
      <Pagination pagination={pagination} onPageChange={onPageChange} />
    </div>
  );
}
