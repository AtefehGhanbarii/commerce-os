import { CategoryManager } from "@/src/features/products/components/admin/CategoryManager";

export default function AdminCategoriesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
          مدیریت دسته‌بندی‌ها
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          دسته‌های اصلی و زیر‌دسته‌های محصولات فروشگاه را مدیریت کنید.
        </p>
      </div>

      <CategoryManager />
    </div>
  );
}
