"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Mail,
  Phone,
  RefreshCw,
  Search,
  ShoppingBag,
  Users,
} from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";

import {
  DataTable,
  dataTableFeatures,
} from "@/src/components/ui/table/DataTable";

import { useCustomers } from "../../hooks/useCustomers";

function formatPrice(price: number) {
  return `${price.toLocaleString("fa-IR")} تومان`;
}

function formatDate(date: string | null) {
  if (!date) return "بدون سفارش";

  return new Intl.DateTimeFormat("fa-IR", {
    timeZone: "Asia/Tehran",
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(date));
}

function getInitial(name: string) {
  return name.trim().charAt(0).toUpperCase() || "؟";
}

export function AdminCustomersPage() {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  const { data, isPending, isError, error, refetch, isFetching } = useCustomers(
    {
      page,
      limit: 10,
      ...(search ? { search } : {}),
    },
  );

  const customers = data?.data ?? [];
  const pagination = data?.pagination;

  type Customer = (typeof customers)[number];

  const columns: ColumnDef<typeof dataTableFeatures, Customer>[] = [
    {
      accessorKey: "name",
      header: "مشتری",
      cell: ({ row }) => {
        const customer = row.original;

        return (
          <div className="flex min-w-[220px] items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 font-semibold text-primary">
              {getInitial(customer.name)}
            </div>

            <div className="min-w-0">
              <Link
                href={`/admin/customers/${customer.id}`}
                className="font-medium transition hover:text-primary hover:underline"
              >
                {customer.name}
              </Link>

              <p dir="ltr" className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                {customer.phone ? <><Phone size={12} /><span>{customer.phone}</span></> : <><Mail size={12} /><span>{customer.email || "بدون اطلاعات تماس"}</span></>}
              </p>
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: "createdAt",
      header: "تاریخ عضویت",
      cell: ({ row }) => (
        <span className="whitespace-nowrap text-muted-foreground">
          {formatDate(row.original.createdAt)}
        </span>
      ),
    },
    {
      accessorKey: "totalOrders",
      header: "تعداد سفارش",
      cell: ({ row }) => (
        <span className="whitespace-nowrap tabular-nums">
          {row.original.totalOrders.toLocaleString("fa-IR")}
        </span>
      ),
    },
    {
      accessorKey: "totalPurchases",
      header: "مجموع خرید موفق",
      cell: ({ row }) => (
        <span className="whitespace-nowrap font-medium">
          {formatPrice(row.original.totalPurchases)}
        </span>
      ),
    },
    {
      accessorKey: "lastOrderAt",
      header: "آخرین سفارش",
      cell: ({ row }) => (
        <span className="whitespace-nowrap text-muted-foreground">
          {formatDate(row.original.lastOrderAt)}
        </span>
      ),
    },
  ];

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSearch(searchInput.trim());
    setPage(1);
  };

  const clearSearch = () => {
    setSearchInput("");
    setSearch("");
    setPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
            مدیریت مشتریان
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            اطلاعات مشتریان ثبت‌نام‌شده و سوابق خرید آن‌ها را مشاهده کنید.
          </p>
        </div>

        <button
          type="button"
          onClick={() => refetch()}
          disabled={isFetching}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-border px-4 text-sm font-medium transition hover:bg-background disabled:opacity-50"
        >
          <RefreshCw size={16} className={isFetching ? "animate-spin" : ""} />
          بروزرسانی
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex items-center gap-4 rounded-2xl border border-border bg-background p-5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Users size={23} />
          </div>

          <div>
            <p className="text-sm text-muted-foreground">تعداد کل مشتریان</p>

            <p className="mt-1 text-2xl font-bold tabular-nums">
              {pagination ? pagination.total.toLocaleString("fa-IR") : "—"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-border bg-background p-5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-success/10 text-success">
            <ShoppingBag size={23} />
          </div>

          <div>
            <p className="text-sm text-muted-foreground">مشتریان این صفحه</p>

            <p className="mt-1 text-2xl font-bold tabular-nums">
              {isPending ? "—" : customers.length.toLocaleString("fa-IR")}
            </p>
          </div>
        </div>
      </div>

      {/* Search */}
      <section className="rounded-2xl border border-border bg-background p-4">
        <form
          onSubmit={handleSearch}
          className="flex flex-col gap-3 sm:flex-row"
        >
          <div className="relative min-w-0 flex-1">
            <Search
              size={18}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            />

            <input
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="جست‌وجو بر اساس نام، موبایل یا ایمیل..."
              className="h-11 w-full rounded-xl border border-border bg-background pr-10 pl-3 text-sm outline-none transition focus:border-primary"
            />
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              className="h-11 flex-1 rounded-xl bg-primary px-5 text-sm font-medium text-primary-foreground transition hover:opacity-90 sm:flex-none"
            >
              جست‌وجو
            </button>

            {(search || searchInput) && (
              <button
                type="button"
                onClick={clearSearch}
                className="h-11 rounded-xl border border-border px-4 text-sm transition hover:bg-surface"
              >
                پاک کردن
              </button>
            )}
          </div>
        </form>
      </section>

      {/* Customers */}
      <section className="min-w-0 overflow-hidden rounded-2xl border border-border bg-background">
        <div className="flex items-center justify-between border-b border-border px-4 py-4 sm:px-5">
          <div>
            <h2 className="font-semibold">فهرست مشتریان</h2>

            <p className="mt-1 text-xs text-muted-foreground">
              {pagination
                ? `${pagination.total.toLocaleString("fa-IR")} مشتری`
                : "مشتریان فروشگاه"}
            </p>
          </div>
        </div>

        {isPending ? (
          <div className="space-y-4 p-5">
            {Array.from({ length: 5 }).map((_, index) => (
              <div
                key={index}
                className="h-16 animate-pulse rounded-xl bg-surface"
              />
            ))}
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center justify-center gap-3 px-5 py-16 text-center">
            <p className="text-sm font-medium text-danger">
              دریافت اطلاعات مشتریان با خطا مواجه شد.
            </p>

            <p className="text-sm text-muted-foreground">
              {error instanceof Error
                ? error.message
                : "لطفاً دوباره تلاش کنید."}
            </p>

            <button
              type="button"
              onClick={() => refetch()}
              className="rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90"
            >
              تلاش مجدد
            </button>
          </div>
        ) : customers.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 px-5 py-16 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-surface text-muted-foreground">
              <Users size={26} />
            </div>

            <h3 className="font-semibold">
              {search ? "مشتری‌ای پیدا نشد" : "هنوز مشتری‌ای ثبت نشده است"}
            </h3>

            <p className="text-sm text-muted-foreground">
              {search
                ? "عبارت جست‌وجو را تغییر دهید و دوباره تلاش کنید."
                : "با ثبت‌نام کاربران، فهرست مشتریان در این قسمت نمایش داده می‌شود."}
            </p>
          </div>
        ) : (
          <>
            {/* Desktop DataTable */}
            <div className="hidden lg:block">
              <DataTable
                columns={columns}
                data={customers}
                minWidth="950px"
                showPagination={false}
              />
            </div>

            {/* Mobile and tablet cards */}
            <div className="divide-y divide-border lg:hidden">
              {customers.map((customer) => (
                <article key={customer.id} className="space-y-4 p-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/10 font-semibold text-primary">
                      {getInitial(customer.name)}
                    </div>

                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/admin/customers/${customer.id}`}
                        className="block truncate font-semibold transition hover:text-primary"
                      >
                        {customer.name}
                      </Link>

                      <p dir="ltr" className="mt-1 flex items-center gap-1.5 truncate text-xs text-muted-foreground">
                        {customer.phone ? <><Phone size={12} className="shrink-0" />{customer.phone}</> : <><Mail size={12} className="shrink-0" />{customer.email || "بدون اطلاعات تماس"}</>}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 rounded-xl bg-surface p-3">
                    <div>
                      <p className="text-xs text-muted-foreground">
                        تاریخ عضویت
                      </p>
                      <p className="mt-1 text-sm font-medium">
                        {formatDate(customer.createdAt)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-muted-foreground">
                        تعداد سفارش
                      </p>
                      <p className="mt-1 text-sm font-medium">
                        {customer.totalOrders.toLocaleString("fa-IR")}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-muted-foreground">
                        مجموع خرید موفق
                      </p>
                      <p className="mt-1 text-sm font-medium">
                        {formatPrice(customer.totalPurchases)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-muted-foreground">
                        آخرین سفارش
                      </p>
                      <p className="mt-1 text-sm font-medium">
                        {formatDate(customer.lastOrderAt)}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {/* Pagination */}
            {pagination && pagination.totalPages > 1 && (
              <div className="flex flex-col gap-4 border-t border-border px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                <p className="text-sm text-muted-foreground">
                  صفحه {pagination.page.toLocaleString("fa-IR")} از{" "}
                  {pagination.totalPages.toLocaleString("fa-IR")}
                </p>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={pagination.page <= 1}
                    onClick={() => setPage((current) => current - 1)}
                    className="inline-flex h-9 items-center gap-1 rounded-lg border border-border px-3 text-sm transition hover:bg-surface disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronRight size={16} />
                    قبلی
                  </button>

                  <button
                    type="button"
                    disabled={pagination.page >= pagination.totalPages}
                    onClick={() => setPage((current) => current + 1)}
                    className="inline-flex h-9 items-center gap-1 rounded-lg border border-border px-3 text-sm transition hover:bg-surface disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    بعدی
                    <ChevronLeft size={16} />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
