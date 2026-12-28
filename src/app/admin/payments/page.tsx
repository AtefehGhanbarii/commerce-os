"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CreditCard, LockKeyhole, Pencil, Plus, ShieldCheck } from "lucide-react";
import {
  createAdminPaymentGateway,
  getAdminPaymentGateways,
  updateAdminPaymentGateway,
  type PaymentGatewayConfig,
  type PaymentGatewayInput,
} from "@/src/features/payments/services/admin-payment-gateway-api";

const emptyForm: PaymentGatewayInput = {
  code: "mock-sandbox",
  displayName: "درگاه آزمایشی",
  provider: "MOCK",
  environment: "SANDBOX",
  isActive: true,
  isDefault: false,
  sortOrder: 0,
  credentials: { mockSecret: "" },
};

const numberFormat = (value: number) =>
  new Intl.NumberFormat("fa-IR").format(value);

export default function AdminPaymentsPage() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState<PaymentGatewayInput>(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState("");

  const query = useQuery({
    queryKey: ["admin", "payment-gateways"],
    queryFn: getAdminPaymentGateways,
  });

  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: ["admin", "payment-gateways"] });

  const saveMutation = useMutation({
    mutationFn: () => {
      if (!editingId) {
        return createAdminPaymentGateway(form);
      }

      const { credentials, ...config } = form;
      return updateAdminPaymentGateway(editingId, {
        displayName: config.displayName,
        environment: config.environment,
        isActive: config.isActive,
        isDefault: config.isDefault,
        sortOrder: config.sortOrder,
        ...(credentials?.mockSecret.trim()
          ? { credentials: { mockSecret: credentials.mockSecret.trim() } }
          : {}),
      });
    },
    onSuccess: () => {
      setFeedback("تنظیمات درگاه ذخیره شد.");
      setForm(emptyForm);
      setEditingId(null);
      refresh();
    },
    onError: (error) =>
      setFeedback(error instanceof Error ? error.message : "ذخیره تنظیمات انجام نشد."),
  });

  const updateField = <K extends keyof PaymentGatewayInput>(
    key: K,
    value: PaymentGatewayInput[K],
  ) => setForm((current) => ({ ...current, [key]: value }));

  const startEdit = (gateway: PaymentGatewayConfig) => {
    setEditingId(gateway.id);
    setForm({
      code: gateway.code,
      displayName: gateway.displayName,
      provider: "MOCK",
      environment: gateway.environment,
      isActive: gateway.isActive,
      isDefault: gateway.isDefault,
      sortOrder: gateway.sortOrder,
      credentials: { mockSecret: "" },
    });
    setFeedback("");
  };

  const startCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setFeedback("");
  };

  const gateways = query.data?.data ?? [];

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-foreground">درگاه‌های پرداخت</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          تنظیمات درگاه‌ها و انتخاب درگاه پیش‌فرض پرداخت سفارش‌ها را مدیریت کن.
        </p>
      </header>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.3fr)_minmax(320px,0.7fr)]">
        <section className="rounded-2xl border border-border bg-background">
          <div className="flex items-center justify-between border-b border-border p-5">
            <div>
              <h2 className="font-semibold text-foreground">درگاه‌های تعریف‌شده</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                {numberFormat(gateways.length)} درگاه ثبت‌شده
              </p>
            </div>
            <button
              type="button"
              onClick={startCreate}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground"
            >
              <Plus size={16} />
              افزودن درگاه
            </button>
          </div>

          {query.isLoading ? (
            <div className="p-6 text-sm text-muted-foreground">در حال دریافت اطلاعات...</div>
          ) : query.isError ? (
            <div className="p-6 text-sm text-danger">
              دریافت تنظیمات درگاه‌ها با خطا مواجه شد.
            </div>
          ) : gateways.length === 0 ? (
            <div className="p-8 text-center text-sm text-muted-foreground">
              هنوز درگاهی تعریف نشده است.
            </div>
          ) : (
            <div className="divide-y divide-border">
              {gateways.map((gateway) => (
                <div
                  key={gateway.id}
                  className="flex flex-wrap items-center justify-between gap-4 p-5"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-foreground">{gateway.displayName}</p>
                      {gateway.isDefault && (
                        <span className="rounded-md bg-primary/10 px-2 py-1 text-[10px] text-primary">
                          پیش‌فرض
                        </span>
                      )}
                      {!gateway.isActive && (
                        <span className="rounded-md bg-surface px-2 py-1 text-[10px] text-muted-foreground">
                          غیرفعال
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {gateway.code} · {gateway.provider} · {gateway.environment === "SANDBOX" ? "آزمایشی" : "عملیاتی"}
                    </p>
                    <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                      {gateway.hasCredentials ? (
                        <><ShieldCheck size={14} /> اطلاعات محرمانه ثبت شده است</>
                      ) : (
                        <><LockKeyhole size={14} /> اطلاعات محرمانه ثبت نشده است</>
                      )}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => startEdit(gateway)}
                    className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-xs font-medium text-foreground hover:bg-surface"
                  >
                    <Pencil size={14} />
                    ویرایش
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-border bg-background p-5">
          <div className="mb-5 flex items-center gap-2">
            <CreditCard size={19} />
            <h2 className="font-semibold text-foreground">
              {editingId ? "ویرایش درگاه" : "افزودن درگاه آزمایشی"}
            </h2>
          </div>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              setFeedback("");
              saveMutation.mutate();
            }}
            className="space-y-4"
          >
            <label className="block space-y-1.5 text-sm">
              <span className="font-medium text-foreground">کد یکتا</span>
              <input
                required
                disabled={Boolean(editingId)}
                value={form.code}
                onChange={(event) => updateField("code", event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))}
                className="h-10 w-full rounded-lg border border-border bg-background px-3 text-left text-sm outline-none focus:border-primary disabled:bg-surface"
              />
            </label>

            <label className="block space-y-1.5 text-sm">
              <span className="font-medium text-foreground">نام نمایشی</span>
              <input
                required
                value={form.displayName}
                onChange={(event) => updateField("displayName", event.target.value)}
                placeholder="درگاه آزمایشی"
                className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none focus:border-primary"
              />
            </label>

            <label className="block space-y-1.5 text-sm">
              <span className="font-medium text-foreground">محیط</span>
              <select
                value={form.environment}
                onChange={(event) => updateField("environment", event.target.value as PaymentGatewayInput["environment"])}
                className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none focus:border-primary"
              >
                <option value="SANDBOX">آزمایشی</option>
                <option value="PRODUCTION">عملیاتی</option>
              </select>
            </label>

            <label className="block space-y-1.5 text-sm">
              <span className="font-medium text-foreground">
                کلید محرمانه MOCK {editingId ? "(در صورت تغییر وارد کن)" : ""}
              </span>
              <input
                type="password"
                autoComplete="new-password"
                required={!editingId}
                value={form.credentials?.mockSecret ?? ""}
                onChange={(event) =>
                  updateField("credentials", { mockSecret: event.target.value })
                }
                placeholder={editingId ? "برای حفظ کلید فعلی خالی بگذار" : "حداقل ۳۲ کاراکتر"}
                className="h-10 w-full rounded-lg border border-border bg-background px-3 text-left text-sm outline-none focus:border-primary"
              />
              <span className="block text-xs leading-5 text-muted-foreground">
                کلید به‌صورت رمزنگاری‌شده ذخیره می‌شود و بعداً قابل مشاهده نیست.
              </span>
            </label>

            <label className="flex items-center gap-2 text-sm text-foreground">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(event) => updateField("isActive", event.target.checked)}
                className="h-4 w-4 accent-primary"
              />
              درگاه فعال باشد
            </label>

            <label className="flex items-center gap-2 text-sm text-foreground">
              <input
                type="checkbox"
                checked={form.isDefault}
                onChange={(event) => updateField("isDefault", event.target.checked)}
                className="h-4 w-4 accent-primary"
              />
              درگاه پیش‌فرض باشد
            </label>

            {feedback && (
              <p className="rounded-lg bg-surface p-3 text-xs leading-6 text-foreground">
                {feedback}
              </p>
            )}

            <div className="flex gap-2">
              <button
                type="submit"
                disabled={saveMutation.isPending}
                className="min-h-11 flex-1 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50"
              >
                {saveMutation.isPending ? "در حال ذخیره..." : "ذخیره تنظیمات"}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={startCreate}
                  className="rounded-xl border border-border px-4 text-sm font-medium text-foreground"
                >
                  انصراف
                </button>
              )}
            </div>
          </form>
        </section>
      </div>

      <p className="text-xs leading-6 text-muted-foreground">
        در حال حاضر فقط درگاه آزمایشی MOCK قابل استفاده است. پس از پیاده‌سازی Adapter بانکی،
        گزینه‌های همان درگاه در این بخش قابل مدیریت خواهند بود.
      </p>
    </div>
  );
}
