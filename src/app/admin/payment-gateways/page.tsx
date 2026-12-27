"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, CreditCard, Plus, ShieldCheck } from "lucide-react";
import {
  createAdminPaymentGateway,
  getAdminPaymentGateways,
  updateAdminPaymentGateway,
  type PaymentGatewayConfig,
  type PaymentGatewayInput,
  type PaymentProvider,
} from "@/src/features/checkout/services/admin-payment-gateway-api";

const providers: { value: PaymentProvider; label: string }[] = [
  { value: "MOCK", label: "درگاه آزمایشی" },
  { value: "ZIBAL", label: "زیبال" },
  { value: "ZARINPAL", label: "زرین‌پال" },
  { value: "IDPAY", label: "آیدی‌پی" },
  { value: "MELLAT", label: "بانک ملت" },
  { value: "SAMAN", label: "بانک سامان" },
  { value: "SADAD", label: "سداد" },
  { value: "PASARGAD", label: "بانک پاسارگاد" },
  { value: "PARSIAN", label: "بانک پارسیان" },
  { value: "IRANKISH", label: "ایران‌کیش" },
];

const emptyForm: PaymentGatewayInput = {
  code: "",
  displayName: "",
  provider: "MOCK",
  environment: "SANDBOX",
  isActive: false,
  isDefault: false,
  sortOrder: 0,
};

export default function AdminPaymentGatewaysPage() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState<PaymentGatewayInput>(emptyForm);
  const [credentialsJson, setCredentialsJson] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState("");

  const query = useQuery({
    queryKey: ["admin", "payment-gateways"],
    queryFn: getAdminPaymentGateways,
  });

  const gateways = query.data?.data ?? [];
  const selectedProvider = useMemo(
    () => providers.find((item) => item.value === form.provider),
    [form.provider],
  );
  const isMock = form.provider === "MOCK";

  const saveMutation = useMutation({
    mutationFn: async () => {
      let credentials: Record<string, string> | undefined;
      if (credentialsJson.trim()) {
        try {
          const parsed: unknown = JSON.parse(credentialsJson);
          if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
            throw new Error();
          }
          credentials = Object.fromEntries(
            Object.entries(parsed).map(([key, value]) => {
              if (typeof value !== "string") throw new Error();
              return [key, value];
            }),
          );
        } catch {
          throw new Error("اطلاعات محرمانه باید یک شیء JSON معتبر با مقدارهای متنی باشد.");
        }
      }

      const payload = { ...form, ...(credentials ? { credentials } : {}) };
      return editingId
        ? updateAdminPaymentGateway(editingId, payload)
        : createAdminPaymentGateway(payload);
    },
    onSuccess: () => {
      setFeedback("تنظیمات درگاه ذخیره شد.");
      setForm(emptyForm);
      setCredentialsJson("");
      setEditingId(null);
      queryClient.invalidateQueries({ queryKey: ["admin", "payment-gateways"] });
    },
    onError: (error) => setFeedback(error instanceof Error ? error.message : "ذخیره تنظیمات انجام نشد."),
  });

  const setField = <K extends keyof PaymentGatewayInput>(key: K, value: PaymentGatewayInput[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const startEdit = (gateway: PaymentGatewayConfig) => {
    setEditingId(gateway.id);
    setForm({
      code: gateway.code,
      displayName: gateway.displayName,
      provider: gateway.provider,
      environment: gateway.environment,
      isActive: gateway.isActive,
      isDefault: gateway.isDefault,
      sortOrder: gateway.sortOrder,
    });
    setCredentialsJson("");
    setFeedback("");
  };

  const toggleGateway = (gateway: PaymentGatewayConfig, isActive: boolean) => {
    updateAdminPaymentGateway(gateway.id, {
      isActive,
      ...(isActive ? {} : { isDefault: false }),
    }).then(() => queryClient.invalidateQueries({ queryKey: ["admin", "payment-gateways"] }))
      .catch((error) => setFeedback(error instanceof Error ? error.message : "تغییر وضعیت درگاه انجام نشد."));
  };

  const makeDefault = (gateway: PaymentGatewayConfig) => {
    updateAdminPaymentGateway(gateway.id, { isActive: true, isDefault: true })
      .then(() => queryClient.invalidateQueries({ queryKey: ["admin", "payment-gateways"] }))
      .catch((error) => setFeedback(error instanceof Error ? error.message : "تعیین درگاه پیش‌فرض انجام نشد."));
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback("");
    saveMutation.mutate();
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-foreground">درگاه‌های پرداخت</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          تنظیمات درگاه‌های بانکی را مدیریت کن. اطلاعات محرمانه به‌صورت رمزنگاری‌شده ذخیره می‌شوند.
        </p>
      </header>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.2fr)_minmax(320px,0.8fr)]">
        <section className="rounded-2xl border border-border bg-background">
          <div className="border-b border-border p-5">
            <h2 className="font-semibold text-foreground">درگاه‌های تعریف‌شده</h2>
          </div>
          {query.isLoading ? (
            <p className="p-6 text-sm text-muted-foreground">در حال دریافت اطلاعات...</p>
          ) : query.isError ? (
            <p className="p-6 text-sm text-danger">دریافت درگاه‌ها با خطا مواجه شد.</p>
          ) : gateways.length === 0 ? (
            <p className="p-8 text-center text-sm text-muted-foreground">هنوز درگاهی تعریف نشده است.</p>
          ) : (
            <div className="divide-y divide-border">
              {gateways.map((gateway) => (
                <div key={gateway.id} className="flex flex-wrap items-center justify-between gap-4 p-5">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-foreground">{gateway.displayName}</p>
                      {gateway.isDefault && <span className="rounded-md bg-primary/10 px-2 py-1 text-[10px] text-primary">پیش‌فرض</span>}
                      <span className={gateway.isActive ? "rounded-md bg-emerald-500/10 px-2 py-1 text-[10px] text-emerald-700" : "rounded-md bg-surface px-2 py-1 text-[10px] text-muted-foreground"}>
                        {gateway.isActive ? "فعال" : "غیرفعال"}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">{gateway.code} · {gateway.environment === "SANDBOX" ? "آزمایشی" : "عملیاتی"}</p>
                    <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      {gateway.hasCredentials ? "اطلاعات محرمانه ثبت شده" : "اطلاعات محرمانه ثبت نشده"}
                      {!gateway.supported && <span className="text-amber-700">· اتصال فنی هنوز آماده نیست</span>}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {gateway.supported && !gateway.isDefault && (
                      <button type="button" onClick={() => makeDefault(gateway)} className="rounded-lg border border-border px-3 py-2 text-xs font-medium text-foreground hover:bg-surface">پیش‌فرض کردن</button>
                    )}
                    <button type="button" onClick={() => startEdit(gateway)} className="rounded-lg border border-border px-3 py-2 text-xs font-medium text-foreground hover:bg-surface">ویرایش</button>
                    {gateway.supported && (
                      <button type="button" onClick={() => toggleGateway(gateway, !gateway.isActive)} className="rounded-lg px-3 py-2 text-xs font-medium text-primary hover:bg-primary/5">
                        {gateway.isActive ? "غیرفعال‌سازی" : "فعال‌سازی"}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-border bg-background p-5">
          <div className="mb-5 flex items-center gap-2">
            {editingId ? <CreditCard size={19} /> : <Plus size={19} />}
            <h2 className="font-semibold text-foreground">{editingId ? "ویرایش درگاه" : "افزودن درگاه"}</h2>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="block space-y-1.5 text-sm">
              <span className="font-medium text-foreground">نوع درگاه</span>
              <select value={form.provider} onChange={(e) => {
                const provider = e.target.value as PaymentProvider;
                setField("provider", provider);
                if (provider !== "MOCK") setField("isActive", false);
                setField("isDefault", false);
              }} disabled={Boolean(editingId)} className="h-11 w-full rounded-lg border border-border bg-background px-3 text-sm">
                {providers.map((provider) => <option key={provider.value} value={provider.value}>{provider.label}</option>)}
              </select>
            </label>
            <label className="block space-y-1.5 text-sm">
              <span className="font-medium text-foreground">عنوان نمایشی</span>
              <input required value={form.displayName} onChange={(e) => setField("displayName", e.target.value)} placeholder="درگاه آزمایشی" className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none focus:border-primary" />
            </label>
            <label className="block space-y-1.5 text-sm">
              <span className="font-medium text-foreground">کد یکتا</span>
              <input required disabled={Boolean(editingId)} value={form.code} onChange={(e) => setField("code", e.target.value.toUpperCase().replace(/[^A-Z0-9_]/g, "_"))} placeholder="MOCK_MAIN" className="h-10 w-full rounded-lg border border-border bg-background px-3 text-left text-sm outline-none focus:border-primary disabled:bg-surface" />
            </label>
            <label className="block space-y-1.5 text-sm">
              <span className="font-medium text-foreground">محیط</span>
              <select value={form.environment} onChange={(e) => setField("environment", e.target.value as PaymentGatewayInput["environment"])} className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm">
                <option value="SANDBOX">آزمایشی</option>
                <option value="PRODUCTION">عملیاتی</option>
              </select>
            </label>
            <label className="block space-y-1.5 text-sm">
              <span className="font-medium text-foreground">اطلاعات محرمانه (JSON)</span>
              <textarea rows={3} value={credentialsJson} onChange={(e) => setCredentialsJson(e.target.value)} placeholder={isMock ? '{"mockSecret":"یک کلید تصادفی حداقل ۳۲ کاراکتری"}' : '{"merchantId":"...","apiKey":"..."}'} className="w-full rounded-lg border border-border bg-background p-3 text-left text-xs outline-none focus:border-primary" dir="ltr" />
              {editingId && <span className="block text-xs text-muted-foreground">برای حفظ اطلاعات قبلی، این قسمت را خالی بگذار؛ برای تعویض کلیدها JSON جدید وارد کن.</span>}
            </label>
            {!isMock && (
              <p className="rounded-lg bg-amber-500/10 p-3 text-xs leading-6 text-amber-800">
                {selectedProvider?.label} در فهرست درگاه‌های آینده قرار دارد، اما آداپتور فنی آن هنوز پیاده‌سازی نشده است؛ می‌توانی تنظیماتش را ثبت کنی ولی فعلاً قابل فعال‌سازی نیست.
              </p>
            )}
            {isMock && <p className="rounded-lg bg-surface p-3 text-xs leading-6 text-muted-foreground">درگاه آزمایشی فقط برای تست جریان سفارش است و پرداخت واقعی انجام نمی‌دهد.</p>}
            <label className="flex items-center gap-2 text-sm text-foreground">
              <input type="checkbox" checked={form.isActive} disabled={!isMock} onChange={(e) => setField("isActive", e.target.checked)} className="h-4 w-4 accent-primary" />
              فعال باشد
            </label>
            <label className="flex items-center gap-2 text-sm text-foreground">
              <input type="checkbox" checked={form.isDefault} disabled={!form.isActive} onChange={(e) => setField("isDefault", e.target.checked)} className="h-4 w-4 accent-primary" />
              درگاه پیش‌فرض باشد
            </label>
            {feedback && <p className="rounded-lg bg-surface p-3 text-xs leading-6 text-foreground">{feedback}</p>}
            <div className="flex gap-2">
              <button type="submit" disabled={saveMutation.isPending || (!editingId && !form.code.trim())} className="min-h-11 flex-1 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50">
                {saveMutation.isPending ? "در حال ذخیره..." : "ذخیره تنظیمات"}
              </button>
              {editingId && <button type="button" onClick={() => { setEditingId(null); setForm(emptyForm); setCredentialsJson(""); setFeedback(""); }} className="rounded-xl border border-border px-4 text-sm font-medium text-foreground">انصراف</button>}
            </div>
          </form>
        </section>
      </div>

      <div className="flex items-start gap-3 rounded-xl border border-border bg-background p-4">
        <ShieldCheck size={18} className="mt-0.5 shrink-0 text-muted-foreground" />
        <p className="text-xs leading-6 text-muted-foreground">
          کلیدها و رمزها به‌صورت رمزنگاری‌شده در سرور ذخیره می‌شوند و هیچ‌وقت در پاسخ API نمایش داده نمی‌شوند. فقط درگاه‌هایی که آداپتور فنی آن‌ها آماده باشد امکان فعال‌سازی دارند.
        </p>
        <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-muted-foreground" />
      </div>
    </div>
  );
}
