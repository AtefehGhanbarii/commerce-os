import Link from "next/link";
import {
  ArrowLeft,
  Package,
  MapPin,
  ShoppingBag,
  ChevronLeft,
  ShieldCheck,
} from "lucide-react";

const shortcuts = [
  {
    title: "پیگیری سفارش‌ها",
    description: "مشاهده وضعیت سفارش‌ها و جزئیات خرید",
    href: "/account/orders",
    icon: Package,
  },
  {
    title: "مدیریت آدرس‌ها",
    description: "ثبت و ویرایش آدرس‌های تحویل",
    href: "/account/addresses",
    icon: MapPin,
  },
];

export default function AccountPage() {
  return (
    <div className="space-y-6">
      {/* Welcome */}
      <section className="overflow-hidden rounded-2xl border border-border bg-background p-5 sm:p-7">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <span className="text-xs font-medium text-muted-foreground">
              داشبورد حساب کاربری
            </span>

            <h2 className="mt-3 text-xl font-bold text-foreground sm:text-2xl">
              به حساب کاربری خود خوش آمدید
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-7 text-muted-foreground">
              از این قسمت می‌توانید سفارش‌های خود را پیگیری کنید، آدرس‌های تحویل
              را مدیریت کنید و به بخش‌های مختلف حساب کاربری دسترسی داشته باشید.
            </p>
          </div>

          <div className="hidden h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-surface sm:flex">
            <ShoppingBag
              size={38}
              strokeWidth={1.3}
              className="text-foreground"
            />
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3 border-t border-border pt-5">
          <Link
            href="/products"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
          >
            مشاهده محصولات
            <ArrowLeft size={16} />
          </Link>

          <Link
            href="/account/orders"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border px-5 text-sm font-medium text-foreground transition-colors hover:bg-surface"
          >
            سفارش‌های من
          </Link>
        </div>
      </section>

      {/* Quick Access */}
      <section>
        <div className="mb-4">
          <h3 className="font-bold text-foreground">دسترسی سریع</h3>

          <p className="mt-1 text-xs text-muted-foreground">
            بخش موردنظر خود را انتخاب کنید.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {shortcuts.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                className="group flex items-start gap-4 rounded-2xl border border-border bg-background p-5 transition-all hover:border-primary/30 hover:shadow-sm"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-surface text-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <Icon size={23} strokeWidth={1.7} />
                </div>

                <div className="min-w-0 flex-1">
                  <h4 className="font-bold text-foreground">{item.title}</h4>

                  <p className="mt-2 text-xs leading-6 text-muted-foreground">
                    {item.description}
                  </p>

                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-foreground">
                    مشاهده بخش
                    <ChevronLeft
                      size={14}
                      className="transition-transform group-hover:-translate-x-1"
                    />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Information */}
      <section className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-background">
            <ShieldCheck
              size={21}
              className="text-foreground"
              strokeWidth={1.7}
            />
          </div>

          <div>
            <h3 className="text-sm font-bold text-foreground">
              حساب کاربری شما
            </h3>

            <p className="mt-2 text-xs leading-7 text-muted-foreground">
              اطلاعات سفارش‌ها و آدرس‌های شما در حساب کاربری نگهداری می‌شوند.
              برای مدیریت هر بخش از منوی کنار صفحه استفاده کنید.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
