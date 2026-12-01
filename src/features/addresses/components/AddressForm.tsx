"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import type { Address, AddressInput } from "../types/address.types";

const addressSchema = z.object({
  title: z.string().trim().min(1, "عنوان آدرس را وارد کنید."),
  recipientName: z.string().trim().min(2, "نام گیرنده را وارد کنید."),
  phone: z
    .string()
    .trim()
    .regex(/^(?:\+98|0098|0)?9\d{9}$/, "شماره موبایل معتبر نیست."),
  province: z.string().trim().min(1, "استان را وارد کنید."),
  city: z.string().trim().min(1, "شهر را وارد کنید."),
  postalCode: z
    .string()
    .trim()
    .regex(/^[1-9]\d{9}$/, "کد پستی باید ۱۰ رقم باشد."),
  address: z.string().trim().min(5, "آدرس کامل را وارد کنید."),
  plaque: z.string().optional(),
  unit: z.string().optional(),
  isDefault: z.boolean(),
});

type AddressFormValues = z.infer<typeof addressSchema>;

interface AddressFormProps {
  initialData?: Address | null;
  onSubmit: (data: AddressInput) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
}

export function AddressForm({
  initialData,
  onSubmit,
  onCancel,
  isSubmitting = false,
}: AddressFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AddressFormValues>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      title: "",
      recipientName: "",
      phone: "",
      province: "",
      city: "",
      postalCode: "",
      address: "",
      plaque: "",
      unit: "",
      isDefault: false,
    },
  });

  useEffect(() => {
    reset({
      title: initialData?.title ?? "",
      recipientName: initialData?.recipientName ?? "",
      phone: initialData?.phone ?? "",
      province: initialData?.province ?? "",
      city: initialData?.city ?? "",
      postalCode: initialData?.postalCode ?? "",
      address: initialData?.address ?? "",
      plaque: initialData?.plaque ?? "",
      unit: initialData?.unit ?? "",
      isDefault: initialData?.isDefault ?? false,
    });
  }, [initialData, reset]);

  function submitForm(values: AddressFormValues) {
    onSubmit({
      ...values,
      plaque: values.plaque?.trim() || undefined,
      unit: values.unit?.trim() || undefined,
    });
  }

  const inputClassName =
    "w-full rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm outline-none transition placeholder:text-zinc-400 focus:border-zinc-500";

  function renderError(message?: string) {
    if (!message) return null;

    return <p className="mt-1 text-xs text-red-600">{message}</p>;
  }

  return (
    <form onSubmit={handleSubmit(submitForm)} className="space-y-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-medium">عنوان آدرس</label>
          <input
            {...register("title")}
            placeholder="مثلاً خانه یا محل کار"
            className={inputClassName}
          />
          {renderError(errors.title?.message)}
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">نام گیرنده</label>
          <input
            {...register("recipientName")}
            placeholder="نام و نام خانوادگی"
            className={inputClassName}
          />
          {renderError(errors.recipientName?.message)}
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">شماره موبایل</label>
          <input
            {...register("phone")}
            dir="ltr"
            placeholder="09123456789"
            className={inputClassName}
          />
          {renderError(errors.phone?.message)}
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">استان</label>
          <input
            {...register("province")}
            placeholder="مثلاً تهران"
            className={inputClassName}
          />
          {renderError(errors.province?.message)}
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">شهر</label>
          <input
            {...register("city")}
            placeholder="مثلاً تهران"
            className={inputClassName}
          />
          {renderError(errors.city?.message)}
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">کد پستی</label>
          <input
            {...register("postalCode")}
            dir="ltr"
            maxLength={10}
            placeholder="۱۰ رقم"
            className={inputClassName}
          />
          {renderError(errors.postalCode?.message)}
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">پلاک</label>
          <input
            {...register("plaque")}
            placeholder="شماره پلاک"
            className={inputClassName}
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">واحد</label>
          <input
            {...register("unit")}
            placeholder="شماره واحد"
            className={inputClassName}
          />
        </div>
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium">آدرس کامل</label>
        <textarea
          {...register("address")}
          rows={3}
          placeholder="خیابان، کوچه، خیابان فرعی و..."
          className={`${inputClassName} resize-y`}
        />
        {renderError(errors.address?.message)}
      </div>

      <label className="flex cursor-pointer items-center gap-2 text-sm text-zinc-700">
        <input
          type="checkbox"
          {...register("isDefault")}
          className="size-4 accent-zinc-900"
        />
        انتخاب به‌عنوان آدرس پیش‌فرض
      </label>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="rounded-xl border border-zinc-200 px-5 py-3 text-sm font-medium transition hover:bg-zinc-50 disabled:opacity-50"
        >
          انصراف
        </button>

        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-xl bg-zinc-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting
            ? "در حال ذخیره..."
            : initialData
              ? "ذخیره تغییرات"
              : "ثبت آدرس"}
        </button>
      </div>
    </form>
  );
}
