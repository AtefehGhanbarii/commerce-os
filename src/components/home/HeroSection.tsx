import Link from "next/link";
import { ArrowLeft, ShieldCheck, Truck, Headset } from "lucide-react";

export function HeroSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 pt-8 lg:px-8">
      <div className="relative overflow-hidden rounded-2xl bg-secondary">
        <div className="grid min-h-[420px] items-center gap-10 px-6 py-12 md:grid-cols-2 md:px-12 lg:px-16">
          {/* متن بنر */}
          <div className="relative z-10">
            <span className="inline-flex rounded-full bg-background px-4 py-2 text-sm font-medium text-muted-foreground">
              تجربه‌ای متفاوت از خرید آنلاین
            </span>

            <h1 className="mt-6 max-w-xl text-3xl font-bold leading-relaxed text-foreground md:text-4xl lg:text-5xl">
              انتخاب هوشمندانه،
              <br />
              خرید آسان‌تر
            </h1>

            <p className="mt-5 max-w-md text-base leading-8 text-muted-foreground">
              محصولات مورد نیازت رو با تجربه‌ای ساده، سریع و مطمئن پیدا کن. خرید
              آنلاین رو با Commerce OS متفاوت تجربه کن.
            </p>

            <Link
              href="products"
              className="mt-8 inline-flex items-center gap-3 rounded-lg bg-primary px-6 py-3.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
            >
              مشاهده محصولات
              <ArrowLeft size={18} />
            </Link>
          </div>

          {/* بخش تصویری بنر */}
          <div className="relative flex min-h-64 items-center justify-center">
            <div className="absolute h-64 w-64 rounded-full bg-background md:h-80 md:w-80" />

            <div className="relative z-10 flex h-48 w-48 rotate-[-8deg] items-center justify-center rounded-3xl border border-border bg-background shadow-xl md:h-60 md:w-60">
              <div className="text-center">
                <div className="text-5xl font-bold tracking-tight text-foreground">
                  C
                </div>
                <p className="mt-2 text-sm font-semibold text-muted-foreground">
                  Commerce OS
                </p>
              </div>
            </div>

            <div className="absolute right-4 top-8 h-12 w-12 rounded-xl border border-border bg-background md:right-12" />
            <div className="absolute bottom-4 left-4 h-16 w-16 rounded-2xl border border-border bg-background md:left-12" />
          </div>
        </div>
      </div>

      {/* مزیت‌های فروشگاه */}
      <div className="grid grid-cols-1 gap-4 py-8 sm:grid-cols-3">
        <div className="flex items-center gap-3 rounded-xl border border-border p-4">
          <Truck size={24} className="shrink-0 text-foreground" />
          <div>
            <p className="font-semibold text-foreground">ارسال سریع</p>
            <p className="mt-1 text-sm text-muted-foreground">
              ارسال سفارش به سراسر کشور
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-border p-4">
          <ShieldCheck size={24} className="shrink-0 text-foreground" />
          <div>
            <p className="font-semibold text-foreground">خرید مطمئن</p>
            <p className="mt-1 text-sm text-muted-foreground">
              تجربه خرید امن و آسان
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-border p-4">
          <Headset size={24} className="shrink-0 text-foreground" />
          <div>
            <p className="font-semibold text-foreground">پشتیبانی</p>
            <p className="mt-1 text-sm text-muted-foreground">
              همراه شما در مسیر خرید
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
