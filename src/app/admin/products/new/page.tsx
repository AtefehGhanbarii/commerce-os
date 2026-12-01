import Link from "next/link";
import { ArrowRight, List, Plus } from "lucide-react";

import { ProductForm } from "@/src/features/products/components/ProductForm";

export default function NewProductPage() {
  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div>
        <Link
          href="/admin/products"
          className="mb-4 inline-flex items-center gap-2 text-sm text-muted-foreground transition hover:text-foreground"
        >
          <ArrowRight size={16} />
          بازگشت به فهرست محصولات
        </Link>

        <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
          افزودن محصول جدید
        </h1>

        <p className="mt-2 text-sm text-muted-foreground">
          اطلاعات محصول جدید را وارد کنید تا به فروشگاه اضافه شود.
        </p>
      </div>

      {/* Navigation tabs */}
      <div className="flex items-center gap-1 border-b border-border">
        <Link
          href="/admin/products"
          className="flex items-center gap-2 border-b-2 border-transparent px-4 py-3 text-sm text-muted-foreground transition hover:text-foreground"
        >
          <List size={17} />
          فهرست محصولات
        </Link>

        <Link
          href="/admin/products/new"
          className="relative flex items-center gap-2 border-b-2 border-primary px-4 py-3 text-sm font-semibold text-foreground"
        >
          <Plus size={17} />
          افزودن محصول
        </Link>
      </div>

      {/* Product form */}
      <section className="rounded-2xl border border-border bg-background p-4 sm:p-6 lg:p-8">
        <ProductForm />
      </section>
    </div>
  );
}
