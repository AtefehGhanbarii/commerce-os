"use client";

import Link from "next/link";
import {
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  Package,
  ArrowLeft,
  ShoppingBag,
} from "lucide-react";

import { useCartStore } from "@/src/store/cart-store";

const formatPrice = (price: number) =>
  new Intl.NumberFormat("fa-IR").format(price);

export default function CartPage() {
  const items = useCartStore((state) => state.items);
  const hasHydrated = useCartStore((state) => state.hasHydrated);
  const removeFromCart = useCartStore((state) => state.removeFromCart);
  const updateQuantity = useCartStore((state) => state.updateQuantity);

  const totalPrice = items.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );

  const totalQuantity = items.reduce((total, item) => total + item.quantity, 0);

  if (!hasHydrated) {
    return (
      <main className="min-h-screen bg-background px-4 py-10">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 h-8 w-40 animate-pulse rounded-lg bg-surface" />

          <div className="grid gap-6 lg:grid-cols-3">
            <div className="space-y-4 lg:col-span-2">
              {[1, 2].map((item) => (
                <div
                  key={item}
                  className="h-36 animate-pulse rounded-2xl bg-surface"
                />
              ))}
            </div>
            <div className="h-64 animate-pulse rounded-2xl bg-surface" />
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background px-3 py-6 sm:px-5 sm:py-10">
      <div className="mx-auto max-w-7xl">
        {/* عنوان صفحه */}
        <div className="mb-7 flex items-center justify-between gap-3 sm:mb-9">
          <div>
            <h1 className="text-xl font-bold text-foreground sm:text-2xl">
              سبد خرید
            </h1>

            <p className="mt-2 text-xs text-muted-foreground sm:text-sm">
              {formatPrice(totalQuantity)} کالا در سبد خرید شما
            </p>
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl border border-border px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-surface sm:px-4 sm:text-sm"
          >
            ادامه خرید
            <ArrowLeft size={15} />
          </Link>
        </div>

        {items.length === 0 ? (
          <div className="rounded-2xl border border-border bg-background px-4 py-16 text-center sm:py-24">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-surface">
              <ShoppingBag
                size={38}
                strokeWidth={1.4}
                className="text-muted-foreground"
              />
            </div>

            <h2 className="mt-6 text-lg font-bold text-foreground">
              سبد خرید شما خالی است
            </h2>

            <p className="mt-2 text-sm leading-7 text-muted-foreground">
              هنوز محصولی به سبد خرید اضافه نکرده‌اید.
              <br />
              می‌توانید از فروشگاه محصولات موردنظرتان را انتخاب کنید.
            </p>

            <Link
              href="/products"
              className="mt-7 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-7 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
            >
              مشاهده محصولات
              <ArrowLeft size={16} />
            </Link>
          </div>
        ) : (
          <div className="grid items-start gap-6 lg:grid-cols-3 lg:gap-8">
            {/* لیست محصولات */}
            <section className="space-y-3 lg:col-span-2">
              {items.map((item) => (
                <article
                  key={item.variantId}
                  className="rounded-2xl border border-border bg-background p-3 sm:p-5"
                >
                  <div className="flex gap-3 sm:gap-5">
                    {/* تصویر */}
                    <Link
                      href={`/products/${item.productId}`}
                      className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-surface p-2 sm:h-32 sm:w-32"
                    >
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.title}
                          className="h-full w-full object-contain"
                        />
                      ) : (
                        <Package
                          size={34}
                          strokeWidth={1.2}
                          className="text-muted-foreground"
                        />
                      )}
                    </Link>

                    {/* اطلاعات */}
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <Link
                            href={`/products/${item.productId}`}
                            className="line-clamp-2 text-sm font-semibold leading-6 text-foreground hover:text-muted-foreground sm:text-base"
                          >
                            {item.title}
                          </Link>

                          <p className="mt-1 text-xs text-muted-foreground">
                            مدل: {item.variantTitle}
                          </p>

                          <p className="mt-1 text-[10px] text-muted-foreground">
                            کد کالا: {item.sku}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeFromCart(item.variantId)}
                          aria-label={`حذف ${item.title} از سبد خرید`}
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-danger/10 hover:text-danger"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>

                      <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-3">
                        {/* کنترل تعداد */}
                        <div className="flex h-9 items-center gap-3 rounded-lg border border-border px-2">
                          <button
                            type="button"
                            aria-label="افزایش تعداد"
                            disabled={item.quantity >= 99}
                            onClick={() =>
                              updateQuantity(item.variantId, item.quantity + 1)
                            }
                            className="flex h-7 w-7 items-center justify-center rounded-md text-foreground hover:bg-surface disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <Plus size={15} />
                          </button>

                          <span className="min-w-5 text-center text-sm font-semibold tabular-nums">
                            {formatPrice(item.quantity)}
                          </span>

                          <button
                            type="button"
                            aria-label="کاهش تعداد"
                            onClick={() =>
                              updateQuantity(item.variantId, item.quantity - 1)
                            }
                            className="flex h-7 w-7 items-center justify-center rounded-md text-foreground hover:bg-surface"
                          >
                            <Minus size={15} />
                          </button>
                        </div>

                        {/* قیمت */}
                        <div className="text-left">
                          <p className="text-sm font-bold text-foreground sm:text-base">
                            {formatPrice(item.price * item.quantity)}
                          </p>
                          <p className="mt-0.5 text-[10px] text-muted-foreground">
                            تومان
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </section>

            {/* خلاصه سفارش */}
            <aside className="h-fit rounded-2xl border border-border bg-background p-5 sm:p-6 lg:sticky lg:top-6">
              <h2 className="text-base font-bold text-foreground">
                خلاصه سفارش
              </h2>

              <div className="mt-6 space-y-4">
                <div className="flex justify-between gap-3 text-sm">
                  <span className="text-muted-foreground">تعداد کالاها</span>
                  <span className="font-medium text-foreground">
                    {formatPrice(totalQuantity)} عدد
                  </span>
                </div>

                <div className="flex justify-between gap-3 text-sm">
                  <span className="text-muted-foreground">جمع قیمت کالاها</span>
                  <span className="font-medium text-foreground">
                    {formatPrice(totalPrice)} تومان
                  </span>
                </div>

                <div className="flex justify-between gap-3 text-sm">
                  <span className="text-muted-foreground">هزینه ارسال</span>
                  <span className="text-xs text-muted-foreground">
                    محاسبه در مرحله بعد
                  </span>
                </div>
              </div>

              <div className="my-5 border-t border-border" />

              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-semibold text-foreground">
                  مبلغ کالاها
                </span>
                <div className="text-left">
                  <p className="text-lg font-bold text-foreground">
                    {formatPrice(totalPrice)}
                  </p>
                  <p className="text-[10px] text-muted-foreground">تومان</p>
                </div>
              </div>

              <Link
                href="/checkout"
                className="mt-6 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
              >
                ادامه فرایند خرید
                <ArrowLeft size={17} />
              </Link>

              <p className="mt-3 text-center text-[11px] leading-6 text-muted-foreground">
                برای ثبت سفارش، اطلاعات ارسال را تکمیل کنید.
              </p>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
