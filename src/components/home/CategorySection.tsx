import Link from "next/link";
import {
  Laptop,
  Smartphone,
  Headphones,
  Watch,
  Camera,
  Gamepad2,
  ArrowLeft,
} from "lucide-react";

const categories = [
  {
    id: 1,
    title: "لپ‌تاپ",
    description: "انواع لپ‌تاپ",
    icon: Laptop,
    href: "/products?category=laptop",
  },
  {
    id: 2,
    title: "موبایل",
    description: "گوشی‌های هوشمند",
    icon: Smartphone,
    href: "/products?category=mobile",
  },
  {
    id: 3,
    title: "هدفون",
    description: "هدفون و هندزفری",
    icon: Headphones,
    href: "/products?category=headphones",
  },
  {
    id: 4,
    title: "ساعت هوشمند",
    description: "انواع ساعت",
    icon: Watch,
    href: "/products?category=watch",
  },
  {
    id: 5,
    title: "دوربین",
    description: "دوربین عکاسی",
    icon: Camera,
    href: "/products?category=camera",
  },
  {
    id: 6,
    title: "لوازم جانبی",
    description: "تجهیزات جانبی",
    icon: Gamepad2,
    href: "/products?category=accessories",
  },
];

export function CategorySection() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
      {/* عنوان بخش */}
      <div className="mb-7 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">
            دسته‌بندی محصولات
          </h2>

          <p className="mt-2 text-sm text-muted-foreground">
            محصولات مورد نظرت رو بر اساس دسته‌بندی پیدا کن
          </p>
        </div>

        <Link
          href="/categories"
          className="hidden items-center gap-2 text-sm font-medium text-foreground transition-colors hover:text-muted-foreground sm:flex"
        >
          همه دسته‌بندی‌ها
          <ArrowLeft size={18} />
        </Link>
      </div>

      {/* کارت‌های دسته‌بندی */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {categories.map((category) => {
          const Icon = category.icon;

          return (
            <Link
              key={category.id}
              href={category.href}
              className="group flex flex-col items-center rounded-xl border border-border bg-background p-5 text-center transition-all hover:-translate-y-1 hover:border-foreground/30 hover:shadow-md"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-secondary text-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                <Icon size={26} strokeWidth={1.7} />
              </div>

              <h3 className="mt-4 text-sm font-semibold text-foreground">
                {category.title}
              </h3>

              <p className="mt-1 text-xs text-muted-foreground">
                {category.description}
              </p>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
