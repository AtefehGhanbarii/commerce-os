"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Plus, Truck } from "lucide-react";
import {
  createAdminShippingMethod,
  deactivateAdminShippingMethod,
  getAdminShippingMethods,
  updateAdminShippingMethod,
  type ShippingMethodInput,
} from "@/src/features/checkout/services/admin-shipping-method-api";

const formatPrice = (value: number) => new Intl.NumberFormat("fa-IR").format(value);

const emptyForm: ShippingMethodInput = {
  code: "",
  name: "",
  description: "",
  carrier: "",
  price: 0,
  minDays: null,
  maxDays: null,
  isActive: true,
  isDefault: false,
  sortOrder: 0,
};

export default function AdminShippingPage() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState<ShippingMethodInput>(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState("");

  const query = useQuery({
    queryKey: ["admin", "shipping-methods"],
    queryFn: getAdminShippingMethods,
  });

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["admin", "shipping-methods"] });
  const saveMutation = useMutation({
    mutationFn: () =>
      editingId
        ? updateAdminShippingMethod(editingId, form)
        : createAdminShippingMethod(form),
    onSuccess: () => {
      setFeedback("روش ارسال ذخیره شد.");
      setForm(emptyForm);
      setEditingId(null);
      refresh();
    },
    onError: (error) => setFeedback(error instanceof Error ? error.message : "ذخیره روش ارسال انجام نشد."),
  });

  const deactivateMutation = useMutation({
    mutationFn: deactivateAdminShippingMethod,
    onSuccess: () => {
      setFeedback("روش ارسال غیرفعال شد.");
      refresh();
    },
    onError: (error) => setFeedback(error instanceof Error ? error.message : "غیرفعال‌سازی انجام نشد."),
  });

  const methods = query.data?.data ?? [];

  const updateField = <K extends keyof ShippingMethodInput>(key: K, value: ShippingMethodInput[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const startEdit = (method: (typeof methods)[number]) => {
    setEditingId(method.id);
    setForm({
      code: method.code,
      name: method.name,
      description: method.description ?? "",
      carrier: method.carrier ?? "",
      price: method.price,
      minDays: method.minDays,
      maxDays: method.maxDays,
      isActive: method.isActive,
      isDefault: method.isDefault,
      sortOrder: method.sortOrder,
    });
    setFeedback("");
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback("");
    saveMutation.mutate();
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-foreground">روش‌های ارسال</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          هزینه و زمان ارسال را مدیریت کن؛ روش پیش‌فرض برای سفارش‌های جدید انتخاب می‌شود.
        </p>
      </header>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.3fr)_minmax(320px,0.7fr)]">
        <section className="rounded-2xl border border-border bg-background">
          <div className="border-b border-border p-5">
            <h2 className="font-semibold text-foreground">روش‌های تعریف‌شده</h2>
          </div>
          {query.isLoading ? (
            <div className="p-6 text-sm text-muted-foreground">در حال دریافت اطلاعات...</div>
          ) : query.isError ? (
            <div className="p-6 text-sm text-danger">دریافت روش‌های ارسال با خطا مواجه شد.</div>
          ) : methods.length === 0 ? (
            <div className="p-8 text-center text-sm text-muted-foreground">هنوز روشی تعریف نشده است.</div>
          ) : (
            <div className="divide-y divide-border">
              {methods.map((method) => (
                <div key={method.id} className="flex flex-wrap items-center justify-between gap-4 p-5">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-foreground">{method.name}</p>
                      {method.isDefault && <span className="rounded-md bg-primary/10 px-2 py-1 text-[10px] text-primary">پیش‌فرض</span>}
                      {!method.isActive && <span className="rounded-md bg-surface px-2 py-1 text-[10px] text-muted-foreground">غیرفعال</span>}
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">{method.code}{method.carrier ? ` · ${method.carrier}` : ""}</p>
                    <p className="mt-2 text-sm text-foreground">
                      {method.price === 0 ? "پرداخت کرایه در مقصد / رایگان" : `${formatPrice(method.price)} تومان`}
                      {method.minDays !== null && method.maxDays !== null ? ` · ${formatPrice(method.minDays)} تا ${formatPrice(method.maxDays)} روز کاری` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {!method.isDefault && method.isActive && (
                      <button type="button" onClick={() => updateAdminShippingMethod(method.id, { isDefault: true }).then(refresh).catch((error) => setFeedback(error.message))} className="rounded-lg border border-border px-3 py-2 text-xs font-medium text-foreground hover:bg-surface">
                        پیش‌فرض کردن
                      </button>
                    )}
                    <button type="button" onClick={() => startEdit(method)} className="rounded-lg border border-border px-3 py-2 text-xs font-medium text-foreground hover:bg-surface">ویرایش</button>
                    {method.isActive && !method.isDefault && (
                      <button type="button" onClick={() => deactivateMutation.mutate(method.id)} className="rounded-lg px-3 py-2 text-xs font-medium text-danger hover:bg-danger/5">غیرفعال‌سازی</button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-border bg-background p-5">
          <div className="mb-5 flex items-center gap-2">
            {editingId ? <Truck size={19} /> : <Plus size={19} />}
            <h2 className="font-semibold text-foreground">{editingId ? "ویرایش روش ارسال" : "افزودن روش ارسال"}</h2>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="block space-y-1.5 text-sm">
              <span className="font-medium text-foreground">کد یکتا</span>
              <input required disabled={Boolean(editingId)} value={form.code} onChange={(e) => updateField("code", e.target.value.toUpperCase().replace(/[^A-Z0-9_]/g, "_"))} placeholder="POST_PISHRO" className="h-10 w-full rounded-lg border border-border bg-background px-3 text-left text-sm outline-none focus:border-primary disabled:bg-surface" />
            </label>
            <label className="block space-y-1.5 text-sm">
              <span className="font-medium text-foreground">عنوان روش ارسال</span>
              <input required value={form.name} onChange={(e) => updateField("name", e.target.value)} placeholder="پست پیشتاز" className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none focus:border-primary" />
            </label>
            <label className="block space-y-1.5 text-sm">
              <span className="font-medium text-foreground">توضیحات</span>
              <textarea rows={2} value={form.description ?? ""} onChange={(e) => updateField("description", e.target.value)} className="w-full rounded-lg border border-border bg-background p-3 text-sm outline-none focus:border-primary" />
            </label>
            <label className="block space-y-1.5 text-sm">
              <span className="font-medium text-foreground">شرکت حمل‌ونقل</span>
              <input value={form.carrier ?? ""} onChange={(e) => updateField("carrier", e.target.value)} placeholder="POST / TIPAX" className="h-10 w-full rounded-lg border border-border bg-background px-3 text-left text-sm outline-none focus:border-primary" />
            </label>
            <div className="grid grid-cols-3 gap-3">
              <label className="block space-y-1.5 text-sm">
                <span className="font-medium text-foreground">هزینه (تومان)</span>
                <input type="number" min={0} required value={form.price} onChange={(e) => updateField("price", Number(e.target.value))} className="h-10 w-full rounded-lg border border-border bg-background px-2 text-sm outline-none focus:border-primary" />
              </label>
              <label className="block space-y-1.5 text-sm">
                <span className="font-medium text-foreground">حداقل روز</span>
                <input type="number" min={0} value={form.minDays ?? ""} onChange={(e) => updateField("minDays", e.target.value === "" ? null : Number(e.target.value))} className="h-10 w-full rounded-lg border border-border bg-background px-2 text-sm outline-none focus:border-primary" />
              </label>
              <label className="block space-y-1.5 text-sm">
                <span className="font-medium text-foreground">حداکثر روز</span>
                <input type="number" min={0} value={form.maxDays ?? ""} onChange={(e) => updateField("maxDays", e.target.value === "" ? null : Number(e.target.value))} className="h-10 w-full rounded-lg border border-border bg-background px-2 text-sm outline-none focus:border-primary" />
              </label>
            </div>
            <label className="flex items-center gap-2 text-sm text-foreground">
              <input type="checkbox" checked={Boolean(form.isActive)} onChange={(e) => updateField("isActive", e.target.checked)} className="h-4 w-4 accent-primary" />
              فعال باشد
            </label>
            <label className="flex items-center gap-2 text-sm text-foreground">
              <input type="checkbox" checked={Boolean(form.isDefault)} onChange={(e) => updateField("isDefault", e.target.checked)} className="h-4 w-4 accent-primary" />
              روش پیش‌فرض باشد
            </label>
            {feedback && <p className="rounded-lg bg-surface p-3 text-xs leading-6 text-foreground">{feedback}</p>}
            <div className="flex gap-2">
              <button type="submit" disabled={saveMutation.isPending} className="min-h-11 flex-1 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50">
                {saveMutation.isPending ? "در حال ذخیره..." : "ذخیره روش ارسال"}
              </button>
              {editingId && <button type="button" onClick={() => { setEditingId(null); setForm(emptyForm); setFeedback(""); }} className="rounded-xl border border-border px-4 text-sm font-medium text-foreground">انصراف</button>}
            </div>
          </form>
        </section>
      </div>
      <p className="flex items-center gap-2 text-xs text-muted-foreground">
        <Check size={14} /> هزینه‌ها در بک‌اند محاسبه و در سفارش ثبت می‌شوند؛ تغییر تنظیمات روی سفارش‌های قبلی اثر نمی‌گذارد.
      </p>
    </div>
  );
}
