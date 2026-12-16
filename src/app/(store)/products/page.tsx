"use client";

import { Suspense, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  SlidersHorizontal,
  RotateCcw,
  ArrowUpDown,
  PackageSearch,
} from "lucide-react";

import { ProductList } from "@/src/features/products/components/ProductList";
import ProductCategoryFilter from "@/src/features/products/components/ProductCategoryFilter";
import { PriceRangeFilter } from "@/src/features/products/components/PriceRangeFilter";

function ProductsPageContent() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  const search = searchParams.get("search")?.trim() ?? "";

  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  const [filtersOpen, setFiltersOpen] = useState(false);

  const [pagination, setPagination] = useState({
    search,
    page: 1,
  });

  const page = pagination.search === search ? pagination.page : 1;

  const handlePageChange = (nextPage: number) => {
    setPagination({
      search,
      page: nextPage,
    });
  };

  const categoryId = searchParams.get("categoryId") ?? "";

  const handleCategoryChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());

    if (value) {
      params.set("categoryId", value);
    } else {
      params.delete("categoryId");
    }

    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    handlePageChange(1);
  };

  const handleMinPriceChange = (value: string) => {
    setMinPrice(value);
    handlePageChange(1);
  };

  const handleMaxPriceChange = (value: string) => {
    setMaxPrice(value);
    handlePageChange(1);
  };

  const minPriceValue = useMemo(
    () => (minPrice.trim() !== "" ? Number(minPrice) : undefined),
    [minPrice],
  );

  const maxPriceValue = useMemo(
    () => (maxPrice.trim() !== "" ? Number(maxPrice) : undefined),
    [maxPrice],
  );

  const parsedCategoryId = useMemo(
    () => (categoryId.trim() !== "" ? Number(categoryId) : undefined),
    [categoryId],
  );

  const isPriceRangeInvalid =
    (minPriceValue !== undefined &&
      (!Number.isSafeInteger(minPriceValue) || minPriceValue < 0)) ||
    (maxPriceValue !== undefined &&
      (!Number.isSafeInteger(maxPriceValue) || maxPriceValue < 0)) ||
    (minPriceValue !== undefined &&
      maxPriceValue !== undefined &&
      minPriceValue > maxPriceValue);

  const isCategoryInvalid =
    parsedCategoryId !== undefined &&
    (!Number.isSafeInteger(parsedCategoryId) || parsedCategoryId <= 0);

  const hasActiveFilters =
    search !== "" ||
    categoryId !== "" ||
    minPrice.trim() !== "" ||
    maxPrice.trim() !== "";

  const clearAllFilters = () => {
    setMinPrice("");
    setMaxPrice("");
    handlePageChange(1);
    setFiltersOpen(false);

    router.replace(pathname, { scroll: false });
  };

  const hasInvalidFilters = isPriceRangeInvalid || isCategoryInvalid;

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-3 py-6 sm:px-5 sm:py-8 lg:px-8 lg:py-10">
        {/* Page heading */}
        <header className="mb-6 sm:mb-8">
          <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
            همه محصولات
          </h1>

          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            محصولات مورد نظرت را جست‌وجو کن و از میان آن‌ها انتخاب کن.
          </p>
        </header>

        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[250px_minmax(0,1fr)] xl:grid-cols-[270px_minmax(0,1fr)] xl:gap-7">
          {/* Filters */}
          <aside className="h-fit rounded-2xl border border-border bg-background lg:sticky lg:top-5">
            <div className="flex items-center justify-between gap-3 p-4 sm:p-5 lg:pb-4">
              <div className="flex items-center gap-2">
                <SlidersHorizontal size={19} className="text-foreground" />

                <h2 className="font-bold text-foreground">فیلتر محصولات</h2>
              </div>

              <div className="flex items-center gap-3">
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="inline-flex shrink-0 items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
                  >
                    <RotateCcw size={13} />
                    حذف فیلترها
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setFiltersOpen((current) => !current)}
                  aria-expanded={filtersOpen}
                  aria-label={filtersOpen ? "بستن فیلترها" : "نمایش فیلترها"}
                  className="rounded-lg p-1 text-muted-foreground transition-colors hover:bg-surface hover:text-foreground lg:hidden"
                >
                  <SlidersHorizontal size={18} />
                </button>
              </div>
            </div>

            <div
              className={`space-y-5 px-4 pb-4 sm:px-5 sm:pb-5 lg:block lg:px-5 ${
                filtersOpen ? "block" : "hidden"
              }`}
            >
              <div className="border-b border-border pb-5">
                <ProductCategoryFilter
                  value={categoryId}
                  onChange={handleCategoryChange}
                />
              </div>

              <div>
                <PriceRangeFilter
                  minPrice={minPrice}
                  maxPrice={maxPrice}
                  onMinPriceChange={handleMinPriceChange}
                  onMaxPriceChange={handleMaxPriceChange}
                />

                {isPriceRangeInvalid && (
                  <p className="mt-3 text-xs leading-6 text-danger">
                    محدوده قیمت معتبر نیست. حداقل قیمت نباید از حداکثر قیمت
                    بیشتر باشد و قیمت‌ها باید عدد صحیح نامنفی باشند.
                  </p>
                )}
              </div>
            </div>
          </aside>

          {/* Products */}
          <section className="min-w-0">
            <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-border bg-background p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
              <div className="min-w-0">
                <h2 className="text-base font-bold text-foreground sm:text-lg">
                  محصولات فروشگاه
                </h2>

                <p className="mt-1 truncate text-xs text-muted-foreground sm:text-sm">
                  {search
                    ? `نتایج جست‌وجو برای «${search}»`
                    : "محصولات موجود در فروشگاه"}
                </p>
              </div>

              <div className="flex items-center gap-2 self-start rounded-lg bg-surface px-3 py-2 sm:self-auto">
                <ArrowUpDown
                  size={16}
                  className="shrink-0 text-muted-foreground"
                />

                <span className="shrink-0 text-xs text-muted-foreground">
                  مرتب‌سازی:
                </span>

                <span className="text-xs font-semibold text-foreground">
                  جدیدترین
                </span>
              </div>
            </div>

            {hasInvalidFilters ? (
              <div className="rounded-2xl border border-border bg-surface px-4 py-12 text-center">
                <PackageSearch
                  size={32}
                  className="mx-auto mb-3 text-muted-foreground"
                />

                <p className="text-sm font-medium text-foreground">
                  فیلترهای انتخاب‌شده معتبر نیستند.
                </p>

                <p className="mt-2 text-xs text-muted-foreground">
                  لطفاً محدوده قیمت یا دسته‌بندی را بررسی کن.
                </p>

                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="mt-4 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
                >
                  <RotateCcw size={15} />
                  پاک کردن فیلترها
                </button>
              </div>
            ) : (
              <ProductList
                params={{
                  page,
                  limit: 12,
                  search: search || undefined,
                  categoryId: parsedCategoryId,
                  minPrice: minPriceValue,
                  maxPrice: maxPriceValue,
                  sortBy: "createdAt",
                  sortOrder: "desc",
                }}
                page={page}
                onPageChange={handlePageChange}
              />
            )}
          </section>
        </div>
      </div>
    </main>
  );
}

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-background px-4 py-10">
          <div className="mx-auto max-w-7xl space-y-5">
            <div className="h-8 w-48 animate-pulse rounded-lg bg-surface" />

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-[250px_minmax(0,1fr)]">
              <div className="h-52 animate-pulse rounded-2xl bg-surface" />
              <div className="h-96 animate-pulse rounded-2xl bg-surface" />
            </div>
          </div>
        </main>
      }
    >
      <ProductsPageContent />
    </Suspense>
  );
}
