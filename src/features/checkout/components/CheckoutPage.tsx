"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  MapPin,
  Package,
  Plus,
  ShoppingBag,
  Truck,
  CreditCard,
} from "lucide-react";

import { useCartStore } from "@/src/store/cart-store";
import { useAddresses } from "@/src/features/addresses/hooks/useAddresses";
import { useCreateOrder } from "@/src/features/orders/hooks/useOrderMutations";
import { useShippingMethods } from "../hooks/useShippingMethods";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

const formatPrice = (price: number) =>
  new Intl.NumberFormat("fa-IR").format(price);

export function CheckoutPage() {
  const items = useCartStore((state) => state.items);
  const hasHydrated = useCartStore((state) => state.hasHydrated);
  const clearCart = useCartStore((state) => state.clearCart);

  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(
    null,
  );
  const [customerNote, setCustomerNote] = useState("");
  const [selectedShippingMethodId, setSelectedShippingMethodId] = useState<number | null>(null);

  // شناسه سفارش ساخته‌شده؛ برای جلوگیری از ثبت سفارش تکراری
  const [createdOrderId, setCreatedOrderId] = useState<number | null>(null);

  const [paymentError, setPaymentError] = useState("");

  const addressesQuery = useAddresses();
  const createOrderMutation = useCreateOrder();
  const shippingMethodsQuery = useShippingMethods();

  const addresses = addressesQuery.data?.data ?? [];
  const shippingMethods = shippingMethodsQuery.data?.data ?? [];

  const defaultAddress = addresses.find((address) => address.isDefault);

  const effectiveAddressId =
    selectedAddressId ?? defaultAddress?.id ?? addresses[0]?.id ?? null;

  const selectedAddress = useMemo(
    () => addresses.find((address) => address.id === effectiveAddressId),
    [addresses, effectiveAddressId],
  );

  const effectiveShippingMethodId =
    selectedShippingMethodId ??
    shippingMethods.find((method) => method.isDefault)?.id ??
    shippingMethods[0]?.id ??
    null;

  const selectedShippingMethod = shippingMethods.find(
    (method) => method.id === effectiveShippingMethodId,
  );

  const subtotal = items.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );

  const totalQuantity = items.reduce((total, item) => total + item.quantity, 0);
  const shippingCost = selectedShippingMethod?.price ?? 0;
  const estimatedTotal = subtotal + shippingCost;

  // شروع پرداخت سفارش
  const handleStartPayment = async (orderId: number) => {
    if (!API_BASE_URL) {
      throw new Error("آدرس API در تنظیمات پروژه تعریف نشده است.");
    }

    const response = await fetch(`${API_BASE_URL}/payments`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        orderId,
      }),
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || "شروع فرایند پرداخت با خطا مواجه شد.");
    }

    const redirectUrl = result.data?.redirectUrl;

    if (!redirectUrl) {
      throw new Error("آدرس انتقال به درگاه پرداخت دریافت نشد.");
    }

    return redirectUrl as string;
  };

  const handleCreateOrder = async () => {
    if (!selectedAddress || items.length === 0) return;

    setPaymentError("");

    try {
      let orderId = createdOrderId;

      // اگر سفارش قبلاً ساخته نشده، ابتدا آن را ثبت می‌کنیم
      if (!orderId) {
        const response = await createOrderMutation.mutateAsync({
          addressId: selectedAddress.id,
          shippingMethodId: effectiveShippingMethodId!,
          items: items.map((item) => ({
            variantId: item.variantId,
            quantity: item.quantity,
          })),
          customerNote: customerNote.trim() || undefined,
        });

        orderId = response.data.id;
        setCreatedOrderId(orderId);
      }

      // شروع پرداخت سفارش
      const redirectUrl = await handleStartPayment(orderId);

      // فقط پس از موفقیت در شروع پرداخت، سبد خالی می‌شود
      clearCart();

      // انتقال به درگاه Mock
      window.location.assign(redirectUrl);
    } catch (error) {
      console.error("Checkout error:", error);

      setPaymentError(
        error instanceof Error
          ? error.message
          : "خطایی در فرایند پرداخت رخ داده است.",
      );
    }
  };

  if (!hasHydrated) {
    return (
      <div className="space-y-5">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-surface" />
        <div className="h-64 animate-pulse rounded-2xl bg-surface" />
        <div className="h-48 animate-pulse rounded-2xl bg-surface" />
      </div>
    );
  }

  if (items.length === 0 && !createdOrderId) {
    return (
      <div className="rounded-2xl border border-border px-4 py-16 text-center">
        <ShoppingBag
          size={42}
          strokeWidth={1.3}
          className="mx-auto text-muted-foreground"
        />

        <h1 className="mt-5 text-lg font-bold text-foreground">
          سبد خرید شما خالی است
        </h1>

        <p className="mt-2 text-sm text-muted-foreground">
          برای ادامه فرایند خرید، ابتدا محصولی به سبد خرید اضافه کنید.
        </p>

        <Link
          href="/products"
          className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
        >
          مشاهده محصولات
          <ArrowLeft size={16} />
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-xl font-bold text-foreground sm:text-2xl">
          تکمیل سفارش
        </h1>

        <p className="mt-2 text-sm text-muted-foreground">
          آدرس تحویل و اطلاعات سفارش خود را بررسی کنید.
        </p>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-3 lg:gap-8">
        <div className="space-y-6 lg:col-span-2">
          {/* آدرس تحویل */}
          <section className="rounded-2xl border border-border bg-background p-4 sm:p-6">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <MapPin size={20} className="text-foreground" />
                <h2 className="font-bold text-foreground">آدرس تحویل سفارش</h2>
              </div>

              <Link
                href="/account/addresses"
                className="text-xs font-medium text-primary hover:underline sm:text-sm"
              >
                مدیریت آدرس‌ها
              </Link>
            </div>

            {addressesQuery.isLoading ? (
              <div className="h-24 animate-pulse rounded-xl bg-surface" />
            ) : addressesQuery.isError ? (
              <div className="rounded-xl bg-danger/5 p-4">
                <p className="text-sm text-danger">
                  دریافت آدرس‌ها با خطا مواجه شد.
                </p>

                <button
                  type="button"
                  onClick={() => addressesQuery.refetch()}
                  className="mt-3 text-sm font-medium text-foreground underline"
                >
                  تلاش مجدد
                </button>
              </div>
            ) : addresses.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border p-6 text-center">
                <MapPin size={30} className="mx-auto text-muted-foreground" />

                <p className="mt-3 text-sm text-foreground">
                  هنوز آدرسی ثبت نکرده‌اید.
                </p>

                <Link
                  href="/account/addresses"
                  className="mt-4 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
                >
                  <Plus size={16} />
                  افزودن آدرس
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {addresses.map((address) => (
                  <label
                    key={address.id}
                    className={`flex cursor-pointer gap-3 rounded-xl border p-4 transition-colors ${
                      effectiveAddressId === address.id
                        ? "border-primary bg-surface"
                        : "border-border hover:bg-surface"
                    }`}
                  >
                    <input
                      type="radio"
                      name="selectedAddress"
                      value={address.id}
                      checked={effectiveAddressId === address.id}
                      onChange={() => setSelectedAddressId(address.id)}
                      className="mt-1 h-4 w-4 accent-primary"
                    />

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-foreground">
                          {address.title}
                        </span>

                        {address.isDefault && (
                          <span className="rounded-md bg-primary/5 px-2 py-1 text-[10px] text-primary">
                            پیش‌فرض
                          </span>
                        )}
                      </div>

                      <p className="mt-2 text-sm leading-7 text-foreground">
                        {address.province}، {address.city}، {address.address}
                        {address.plaque && `، پلاک ${address.plaque}`}
                        {address.unit && `، واحد ${address.unit}`}
                      </p>

                      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                        <span>{address.recipientName}</span>
                        <span>{address.phone}</span>
                        <span>کد پستی: {address.postalCode}</span>
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            )}
          </section>

          {/* روش ارسال */}
          <section className="rounded-2xl border border-border bg-background p-4 sm:p-6">
            <div className="mb-5 flex items-center gap-2">
              <Truck size={20} className="text-foreground" />
              <h2 className="font-bold text-foreground">روش ارسال سفارش</h2>
            </div>

            {shippingMethodsQuery.isLoading ? (
              <div className="h-24 animate-pulse rounded-xl bg-surface" />
            ) : shippingMethodsQuery.isError ? (
              <div className="rounded-xl bg-danger/5 p-4 text-sm text-danger">
                دریافت روش‌های ارسال با خطا مواجه شد.
                <button
                  type="button"
                  onClick={() => shippingMethodsQuery.refetch()}
                  className="mr-2 font-medium underline"
                >
                  تلاش مجدد
                </button>
              </div>
            ) : shippingMethods.length === 0 ? (
              <p className="rounded-xl bg-surface p-4 text-sm text-muted-foreground">
                در حال حاضر روش ارسالی برای سفارش فعال نیست.
              </p>
            ) : (
              <div className="space-y-3">
                {shippingMethods.map((method) => (
                  <label
                    key={method.id}
                    className={`flex cursor-pointer gap-3 rounded-xl border p-4 transition-colors ${
                      effectiveShippingMethodId === method.id
                        ? "border-primary bg-surface"
                        : "border-border hover:bg-surface"
                    }`}
                  >
                    <input
                      type="radio"
                      name="shippingMethod"
                      value={method.id}
                      checked={effectiveShippingMethodId === method.id}
                      disabled={Boolean(createdOrderId)}
                      onChange={() => setSelectedShippingMethodId(method.id)}
                      className="mt-1 h-4 w-4 accent-primary"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-foreground">
                          {method.name}
                        </span>
                        <span className="text-sm font-bold text-foreground">
                          {method.price === 0
                            ? "پرداخت کرایه در مقصد"
                            : `${formatPrice(method.price)} تومان`}
                        </span>
                      </div>
                      {method.description && (
                        <p className="mt-1 text-xs leading-6 text-muted-foreground">
                          {method.description}
                        </p>
                      )}
                      {method.minDays !== null && method.maxDays !== null && (
                        <p className="mt-1 text-xs text-muted-foreground">
                          زمان تقریبی تحویل: {formatPrice(method.minDays)} تا {formatPrice(method.maxDays)} روز کاری
                        </p>
                      )}
                    </div>
                  </label>
                ))}
              </div>
            )}
          </section>

          {/* روش پرداخت */}
          <section className="rounded-2xl border border-border bg-background p-4 sm:p-6">
            <div className="mb-4 flex items-center gap-2">
              <CreditCard size={20} className="text-foreground" />
              <h2 className="font-bold text-foreground">روش پرداخت</h2>
            </div>
            <div className="flex items-start gap-3 rounded-xl border border-primary bg-surface p-4">
              <input
                type="radio"
                name="paymentMethod"
                checked
                readOnly
                aria-label="پرداخت آنلاین"
                className="mt-1 h-4 w-4 accent-primary"
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-foreground">پرداخت آنلاین</p>
                <p className="mt-1 text-xs leading-6 text-muted-foreground">
                  پرداخت از طریق درگاه بانکی امن انجام می‌شود. در حال حاضر این تنها روش پرداخت فروشگاه است.
                </p>
              </div>
              <CreditCard size={20} className="shrink-0 text-muted-foreground" />
            </div>
          </section>

          {/* محصولات سفارش */}
          <section className="rounded-2xl border border-border bg-background p-4 sm:p-6">
            <div className="mb-5 flex items-center gap-2">
              <Package size={20} className="text-foreground" />

              <h2 className="font-bold text-foreground">محصولات سفارش</h2>

              <span className="text-xs text-muted-foreground">
                ({formatPrice(totalQuantity)} کالا)
              </span>
            </div>

            <div className="divide-y divide-border">
              {items.map((item) => (
                <div
                  key={item.variantId}
                  className="flex gap-3 py-4 first:pt-0 last:pb-0"
                >
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-surface p-2">
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={item.title}
                        width={80}
                        height={80}
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <Package size={30} className="text-muted-foreground" />
                    )}
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col justify-center">
                    <p className="line-clamp-2 text-sm font-semibold leading-6 text-foreground">
                      {item.title}
                    </p>

                    <p className="mt-1 text-xs text-muted-foreground">
                      مدل: {item.variantTitle}
                    </p>

                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs text-muted-foreground">
                        تعداد: {formatPrice(item.quantity)}
                      </span>

                      <span className="text-sm font-bold text-foreground">
                        {formatPrice(item.price * item.quantity)} تومان
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* توضیحات سفارش */}
          <section className="rounded-2xl border border-border bg-background p-4 sm:p-6">
            <h2 className="font-bold text-foreground">توضیحات سفارش</h2>

            <textarea
              value={customerNote}
              onChange={(event) => setCustomerNote(event.target.value)}
              maxLength={2000}
              rows={4}
              disabled={Boolean(createdOrderId)}
              placeholder="اگر توضیحی درباره سفارش یا نحوه تحویل دارید، اینجا بنویسید..."
              className="mt-4 w-full resize-y rounded-xl border border-border bg-background p-3 text-sm leading-7 text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary disabled:opacity-60"
            />

            <p className="mt-2 text-left text-xs text-muted-foreground">
              {customerNote.length} / ۲۰۰۰
            </p>
          </section>
        </div>

        {/* خلاصه سفارش */}
        <aside className="h-fit rounded-2xl border border-border bg-background p-5 sm:p-6 lg:sticky lg:top-6">
          <div className="flex items-center gap-2">
            <ShoppingBag size={19} className="text-foreground" />

            <h2 className="font-bold text-foreground">خلاصه سفارش</h2>
          </div>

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
                {formatPrice(subtotal)} تومان
              </span>
            </div>

            <div className="flex justify-between gap-3 text-sm">
              <span className="text-muted-foreground">هزینه ارسال</span>
              <span className="font-medium text-foreground">
                {selectedShippingMethod
                  ? shippingCost === 0
                    ? "پرداخت در مقصد"
                    : `${formatPrice(shippingCost)} تومان`
                  : "—"}
              </span>
            </div>
          </div>

          <div className="my-5 border-t border-border" />

          <div className="flex items-center justify-between gap-3">
            <span className="text-sm font-semibold text-foreground">
              مبلغ تقریبی سفارش
            </span>

            <div className="text-left">
              <p className="text-lg font-bold text-foreground">
                {formatPrice(estimatedTotal)}
              </p>
              <p className="text-[10px] text-muted-foreground">تومان</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCreateOrder}
            disabled={
              (!createdOrderId && (!selectedAddress || !effectiveShippingMethodId)) ||
              addressesQuery.isLoading ||
              shippingMethodsQuery.isLoading ||
              shippingMethodsQuery.isError ||
              addressesQuery.isError ||
              shippingMethods.length === 0 ||
              createOrderMutation.isPending
            }
            className="mt-6 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            {createOrderMutation.isPending ? (
              "در حال ثبت سفارش..."
            ) : createdOrderId ? (
              <>
                تلاش مجدد برای پرداخت
                <ArrowLeft size={17} />
              </>
            ) : (
              <>
                ثبت سفارش و پرداخت
                <ArrowLeft size={17} />
              </>
            )}
          </button>

          {createOrderMutation.isError && !createdOrderId && (
            <p className="mt-3 rounded-lg bg-danger/5 p-3 text-xs leading-6 text-danger">
              ثبت سفارش انجام نشد. لطفاً موجودی کالاها و اطلاعات سفارش را بررسی
              و دوباره تلاش کنید.
            </p>
          )}

          {paymentError && (
            <div className="mt-3 rounded-lg bg-danger/5 p-3 text-xs leading-6 text-danger">
              {paymentError}
              {createdOrderId && (
                <p className="mt-1">
                  سفارش شما ثبت شده است؛ برای شروع مجدد پرداخت، دوباره تلاش
                  کنید.
                </p>
              )}
            </div>
          )}

          {!selectedAddress && addresses.length > 0 && !createdOrderId && (
            <p className="mt-3 text-center text-xs text-muted-foreground">
              ابتدا آدرس تحویل سفارش را انتخاب کنید.
            </p>
          )}

          <div className="mt-5 flex items-start gap-2 rounded-xl bg-surface p-3">
            <Truck
              size={17}
              className="mt-0.5 shrink-0 text-muted-foreground"
            />

            <p className="text-[11px] leading-6 text-muted-foreground">
              هزینه و زمان ارسال بر اساس روش انتخاب‌شده محاسبه می‌شود. پس از ثبت سفارش، به درگاه پرداخت آنلاین منتقل می‌شوید.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
