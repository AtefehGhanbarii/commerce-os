"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, XCircle, ArrowRight, Loader2 } from "lucide-react";

type PaymentOutcome = "SUCCESS" | "FAILED" | "CANCELLED";

interface VerifyResponse {
  success: boolean;
  message?: string;
  data?: {
    success: boolean;
    requiresReconciliation?: boolean;
    alreadyVerified?: boolean;
  };
}

const outcomes: {
  value: PaymentOutcome;
  title: string;
  description: string;
}[] = [
  {
    value: "SUCCESS",
    title: "پرداخت موفق",
    description: "شبیه‌سازی پرداخت موفق و تأیید تراکنش",
  },
  {
    value: "FAILED",
    title: "پرداخت ناموفق",
    description: "شبیه‌سازی خطا در پرداخت",
  },
  {
    value: "CANCELLED",
    title: "انصراف از پرداخت",
    description: "شبیه‌سازی انصراف کاربر از پرداخت",
  },
];

function MockCheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const token = searchParams.get("token");
  const paymentId = searchParams.get("paymentId");

  const [selectedOutcome, setSelectedOutcome] =
    useState<PaymentOutcome>("SUCCESS");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<
    "SUCCESS" | "FAILED" | "RECONCILIATION" | null
  >(null);

  async function handlePayment() {
    if (!token || !paymentId) {
      setError("اطلاعات بازگشت از درگاه کامل نیست.");
      return;
    }

    const apiUrl = process.env.NEXT_PUBLIC_API_URL;

    if (!apiUrl) {
      setError("آدرس API تنظیم نشده است.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${apiUrl}/payments/verify`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          paymentId: Number(paymentId),
          token,
          outcome: selectedOutcome,
        }),
      });

      const payload: VerifyResponse = await response.json();

      if (!response.ok) {
        throw new Error(payload.message || "بررسی نتیجه پرداخت ناموفق بود.");
      }

      if (payload.data?.requiresReconciliation) {
        setResult("RECONCILIATION");
        return;
      }

      if (payload.data?.success) {
        setResult("SUCCESS");
      } else {
        setResult("FAILED");
      }
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "خطایی در ارتباط با سرور رخ داد.",
      );
    } finally {
      setLoading(false);
    }
  }

  function goToOrders() {
    router.replace("/account/orders");
  }

  if (result) {
    return (
      <main
        dir="rtl"
        className="flex min-h-screen items-center justify-center bg-background px-4 py-10"
      >
        <section className="w-full max-w-md rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
          {result === "SUCCESS" ? (
            <CheckCircle2 className="mx-auto mb-4 size-14 text-green-600" />
          ) : (
            <XCircle className="mx-auto mb-4 size-14 text-destructive" />
          )}

          <h1 className="mb-3 text-xl font-bold">
            {result === "SUCCESS"
              ? "پرداخت با موفقیت انجام شد"
              : result === "FAILED"
                ? "پرداخت انجام نشد"
                : "پرداخت نیازمند بررسی است"}
          </h1>

          <p className="mb-6 text-sm leading-7 text-muted-foreground">
            {result === "SUCCESS"
              ? "تراکنش توسط سرور تأیید شد و سفارش شما ثبت نهایی شد."
              : result === "FAILED"
                ? "سفارش شما تأیید نشده است. می‌توانید وضعیت آن را در حساب کاربری بررسی کنید."
                : "نتیجه پرداخت از درگاه موفق بوده، اما وضعیت سفارش نیازمند بررسی و تطبیق است."}
          </p>

          <button
            type="button"
            onClick={goToOrders}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-medium text-primary-foreground transition hover:opacity-90"
          >
            مشاهده سفارش‌ها
            <ArrowRight className="size-4" />
          </button>
        </section>
      </main>
    );
  }

  return (
    <main
      dir="rtl"
      className="flex min-h-screen items-center justify-center bg-background px-4 py-10"
    >
      <section className="w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-muted">
            <span className="text-xl font-bold">M</span>
          </div>

          <h1 className="mb-2 text-xl font-bold">درگاه پرداخت آزمایشی</h1>

          <p className="text-sm leading-6 text-muted-foreground">
            این صفحه فقط برای آزمایش جریان پرداخت پروژه Commerce OS است.
          </p>
        </div>

        <div className="mb-6 rounded-xl border border-border bg-muted/40 p-4">
          <p className="mb-1 text-xs text-muted-foreground">شناسه پرداخت</p>
          <p className="font-mono text-sm" dir="ltr">
            {paymentId || "نامشخص"}
          </p>
        </div>

        <div className="mb-6 space-y-3">
          <p className="mb-3 text-sm font-semibold">
            نتیجه پرداخت را انتخاب کنید:
          </p>

          {outcomes.map((outcome) => (
            <button
              key={outcome.value}
              type="button"
              disabled={loading}
              onClick={() => setSelectedOutcome(outcome.value)}
              className={`w-full rounded-xl border p-4 text-right transition ${
                selectedOutcome === outcome.value
                  ? "border-primary bg-muted"
                  : "border-border hover:bg-muted/50"
              }`}
            >
              <span className="block text-sm font-semibold">
                {outcome.title}
              </span>
              <span className="mt-1 block text-xs text-muted-foreground">
                {outcome.description}
              </span>
            </button>
          ))}
        </div>

        {error && (
          <p className="mb-4 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
            {error}
          </p>
        )}

        <button
          type="button"
          disabled={loading || !token || !paymentId}
          onClick={handlePayment}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              در حال بررسی پرداخت...
            </>
          ) : (
            "پرداخت و بازگشت به فروشگاه"
          )}
        </button>
      </section>
    </main>
  );
}

export default function MockCheckoutPage() {
  return (
    <Suspense
      fallback={
        <main
          dir="rtl"
          className="flex min-h-screen items-center justify-center bg-background"
        >
          <p className="text-sm text-muted-foreground">
            در حال بارگذاری درگاه پرداخت...
          </p>
        </main>
      }
    >
      <MockCheckoutContent />
    </Suspense>
  );
}
