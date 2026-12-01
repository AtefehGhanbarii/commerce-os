import { Check, Circle, XCircle } from "lucide-react";

import type { OrderStatus } from "../types/order.types";

interface OrderTimelineProps {
  status: OrderStatus;
}

const steps = [
  {
    title: "ثبت سفارش",
    description: "سفارش شما با موفقیت ثبت شد.",
  },
  {
    title: "تأیید پرداخت",
    description: "پرداخت سفارش تأیید شده است.",
  },
  {
    title: "آماده‌سازی سفارش",
    description: "سفارش در حال آماده‌سازی است.",
  },
  {
    title: "ارسال سفارش",
    description: "سفارش به واحد ارسال تحویل داده شده است.",
  },
  {
    title: "تحویل سفارش",
    description: "سفارش به شما تحویل داده شده است.",
  },
];

const statusStep: Record<OrderStatus, number> = {
  PENDING_PAYMENT: 1,
  CONFIRMED: 2,
  PROCESSING: 2,
  SHIPPED: 3,
  DELIVERED: 4,
  CANCELLED: -1,
};

export function OrderTimeline({ status }: OrderTimelineProps) {
  if (status === "CANCELLED") {
    return (
      <section className="rounded-2xl border border-red-200 bg-background p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-red-50">
            <XCircle className="size-5 text-red-600" />
          </div>

          <div>
            <h2 className="font-bold text-foreground">سفارش لغو شده است</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              روند پردازش این سفارش متوقف شده است.
            </p>
          </div>
        </div>
      </section>
    );
  }

  const currentStep = statusStep[status];

  const progressWidth = `${(currentStep / (steps.length - 1)) * 80}%`;

  return (
    <section className="rounded-2xl border border-border bg-background p-5 sm:p-6">
      <h2 className="mb-8 font-bold text-foreground">روند سفارش</h2>

      <div dir="rtl" className="relative">
        {/* خط پس‌زمینه */}
        <div className="absolute right-[10%] left-[10%] top-3.5 h-0.5 bg-border" />

        {/* خط پیشرفت */}
        <div
          className="absolute right-[10%] top-3.5 h-0.5 bg-emerald-500 transition-all duration-500"
          style={{ width: progressWidth }}
        />

        {/* مراحل */}
        <div className="relative grid grid-cols-5">
          {steps.map((step, index) => {
            const isCompleted = index < currentStep;
            const isCurrent = index === currentStep;
            const isPending = index > currentStep;

            return (
              <div
                key={step.title}
                className="flex min-w-0 flex-col items-center text-center"
              >
                <div
                  className={`relative z-10 flex size-7 shrink-0 items-center justify-center rounded-full ring-4 ring-background transition-colors ${
                    isCompleted
                      ? "bg-emerald-100 text-emerald-700"
                      : isCurrent
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground"
                  }`}
                >
                  {isCompleted ? (
                    <Check className="size-4" />
                  ) : isCurrent ? (
                    <span className="size-2 rounded-full bg-current" />
                  ) : (
                    <Circle className="size-4" />
                  )}
                </div>

                <div className="mt-4 px-1 sm:px-2">
                  <p
                    className={`text-[11px] font-semibold leading-5 sm:text-sm ${
                      isPending ? "text-muted-foreground" : "text-foreground"
                    }`}
                  >
                    {step.title}
                  </p>

                  {isCurrent && (
                    <span className="mt-1 inline-block text-[10px] font-medium text-primary sm:text-xs">
                      مرحله فعلی
                    </span>
                  )}

                  <p className="mt-2 hidden text-xs leading-5 text-muted-foreground sm:block">
                    {step.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
