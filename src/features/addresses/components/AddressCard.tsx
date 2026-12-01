"use client";

import { MapPin, Pencil, Trash2, Star, Phone, User } from "lucide-react";

import type { Address } from "../types/address.types";

interface AddressCardProps {
  address: Address;
  onEdit: (address: Address) => void;
  onDelete: (id: number) => void;
  onSetDefault: (id: number) => void;
  isDeleting?: boolean;
  isSettingDefault?: boolean;
}

export function AddressCard({
  address,
  onEdit,
  onDelete,
  onSetDefault,
  isDeleting = false,
  isSettingDefault = false,
}: AddressCardProps) {
  return (
    <article className="rounded-2xl border border-zinc-200 bg-white p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <MapPin size={18} className="text-zinc-500" />

          <h3 className="font-semibold text-zinc-900">{address.title}</h3>

          {address.isDefault && (
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
              آدرس پیش‌فرض
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onEdit(address)}
            aria-label="ویرایش آدرس"
            className="rounded-lg p-2 text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900"
          >
            <Pencil size={17} />
          </button>

          <button
            type="button"
            onClick={() => onDelete(address.id)}
            disabled={isDeleting}
            aria-label="حذف آدرس"
            className="rounded-lg p-2 text-zinc-500 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
          >
            <Trash2 size={17} />
          </button>
        </div>
      </div>

      <div className="space-y-3 text-sm text-zinc-600">
        <div className="flex items-center gap-2">
          <User size={16} />
          <span>{address.recipientName}</span>
        </div>

        <div className="flex items-center gap-2">
          <Phone size={16} />
          <span dir="ltr">{address.phone}</span>
        </div>

        <p className="leading-7">
          {address.province}، {address.city}، {address.address}
          {address.plaque && `، پلاک ${address.plaque}`}
          {address.unit && `، واحد ${address.unit}`}
        </p>

        <p>
          کد پستی: <span dir="ltr">{address.postalCode}</span>
        </p>
      </div>

      {!address.isDefault && (
        <button
          type="button"
          onClick={() => onSetDefault(address.id)}
          disabled={isSettingDefault}
          className="mt-5 flex items-center gap-2 text-sm font-medium text-zinc-700 transition hover:text-zinc-950 disabled:opacity-50"
        >
          <Star size={16} />
          {isSettingDefault
            ? "در حال تغییر..."
            : "انتخاب به‌عنوان آدرس پیش‌فرض"}
        </button>
      )}
    </article>
  );
}
