import Link from "next/link";
import { Plus, Package } from "lucide-react";

import { ProductTable } from "@/src/features/products/components/ProductTable";

export default function AdminProductsPage() {
  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
            مدیریت محصولات
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            محصولات فروشگاه را مشاهده و مدیریت کنید.
          </p>
        </div>

        <Link
          href="/admin/products/new"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-medium text-primary-foreground transition hover:opacity-90"
        >
          <Plus size={18} />
          افزودن محصول
        </Link>
      </div>

      {/* Navigation tabs */}
      <div className="flex items-center gap-1 border-b border-border">
        <Link
          href="/admin/products"
          className="relative flex items-center gap-2 border-b-2 border-primary px-4 py-3 text-sm font-semibold text-foreground"
        >
          <Package size={17} />
          فهرست محصولات
        </Link>

        <Link
          href="/admin/products/new"
          className="flex items-center gap-2 border-b-2 border-transparent px-4 py-3 text-sm text-muted-foreground transition hover:text-foreground"
        >
          <Plus size={17} />
          افزودن محصول
        </Link>
      </div>

      {/* Product list */}
      <section className="min-w-0 overflow-hidden rounded-2xl border border-border bg-background">
        <ProductTable />
      </section>
    </div>
  );
}
