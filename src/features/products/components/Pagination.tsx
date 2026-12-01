"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ProductsPagination } from "../types/product.types";

interface PaginationProps {
  pagination: ProductsPagination;
  onPageChange: (page: number) => void;
}

export function Pagination({ pagination, onPageChange }: PaginationProps) {
  const { page, totalPages, hasNextPage, hasPreviousPage } = pagination;

  if (totalPages <= 1) {
    return null;
  }

  return (
    <nav
      aria-label="صفحه‌بندی محصولات"
      className="mt-8 flex flex-wrap items-center justify-center gap-2"
    >
      {/* Previous Page */}
      <button
        type="button"
        onClick={() => onPageChange(page - 1)}
        disabled={!hasPreviousPage}
        aria-label="صفحه قبل"
        className="flex h-10 items-center gap-1 rounded-lg border border-border px-3 text-sm text-foreground transition-colors hover:bg-surface disabled:cursor-not-allowed disabled:opacity-40"
      >
        <ChevronRight size={17} />
        <span>قبلی</span>
      </button>

      {/* Page Numbers */}
      {Array.from({ length: totalPages }, (_, index) => index + 1).map(
        (pageNumber) => (
          <button
            key={pageNumber}
            type="button"
            onClick={() => onPageChange(pageNumber)}
            aria-label={`صفحه ${pageNumber}`}
            aria-current={page === pageNumber ? "page" : undefined}
            className={`h-10 min-w-10 rounded-lg border px-3 text-sm transition-colors ${
              page === pageNumber
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border text-foreground hover:bg-surface"
            }`}
          >
            {new Intl.NumberFormat("fa-IR").format(pageNumber)}
          </button>
        ),
      )}

      {/* Next Page */}
      <button
        type="button"
        onClick={() => onPageChange(page + 1)}
        disabled={!hasNextPage}
        aria-label="صفحه بعد"
        className="flex h-10 items-center gap-1 rounded-lg border border-border px-3 text-sm text-foreground transition-colors hover:bg-surface disabled:cursor-not-allowed disabled:opacity-40"
      >
        <span>بعدی</span>
        <ChevronLeft size={17} />
      </button>
    </nav>
  );
}
