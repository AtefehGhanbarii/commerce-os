"use client";

import { useCallback, useState } from "react";
import { Plus, MapPin } from "lucide-react";

import { AddressCard } from "./AddressCard";
import { AddressForm } from "./AddressForm";
import { AddressModal } from "./AddressModal";

import { useAddresses } from "../hooks/useAddresses";
import {
  useCreateAddress,
  useUpdateAddress,
  useDeleteAddress,
  useSetDefaultAddress,
} from "../hooks/useAddressMutations";

import type { Address, AddressInput } from "../types/address.types";

export function AddressList() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);

  const addressesQuery = useAddresses();

  const createMutation = useCreateAddress();
  const updateMutation = useUpdateAddress();
  const deleteMutation = useDeleteAddress();
  const defaultMutation = useSetDefaultAddress();

  const addresses = addressesQuery.data?.data ?? [];

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  function openCreateForm() {
    setEditingAddress(null);
    setIsFormOpen(true);
  }

  function openEditForm(address: Address) {
    setEditingAddress(address);
    setIsFormOpen(true);
  }

  const closeForm = useCallback(() => {
    setIsFormOpen(false);
    setEditingAddress(null);
  }, []);

  async function handleSubmit(data: AddressInput) {
    try {
      if (editingAddress) {
        await updateMutation.mutateAsync({
          id: editingAddress.id,
          data,
        });
      } else {
        await createMutation.mutateAsync(data);
      }

      closeForm();
    } catch (error) {
      console.error("Address save error:", error);
    }
  }

  async function handleDelete(id: number) {
    const confirmed = window.confirm("آیا از حذف این آدرس مطمئن هستید؟");

    if (!confirmed) return;

    try {
      await deleteMutation.mutateAsync(id);
    } catch (error) {
      console.error("Address delete error:", error);
    }
  }

  async function handleSetDefault(id: number) {
    try {
      await defaultMutation.mutateAsync(id);
    } catch (error) {
      console.error("Set default address error:", error);
    }
  }

  if (addressesQuery.isLoading) {
    return (
      <div className="rounded-2xl border border-zinc-200 p-8 text-center text-sm text-zinc-500">
        در حال دریافت آدرس‌ها...
      </div>
    );
  }

  if (addressesQuery.isError) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
        دریافت آدرس‌ها با خطا مواجه شد.
        <button
          type="button"
          onClick={() => addressesQuery.refetch()}
          className="mr-2 font-semibold underline"
        >
          تلاش مجدد
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-bold text-zinc-900">آدرس‌های من</h2>
          <p className="mt-1 text-sm text-zinc-500">
            آدرس‌های تحویل سفارش‌هایت را مدیریت کن.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          className="flex items-center justify-center gap-2 rounded-xl bg-zinc-900 px-4 py-3 text-sm font-medium text-white transition hover:bg-zinc-700"
        >
          <Plus size={18} />
          افزودن آدرس جدید
        </button>
      </div>

      <AddressModal
        isOpen={isFormOpen}
        title={editingAddress ? "ویرایش آدرس" : "ثبت آدرس جدید"}
        onClose={closeForm}
      >
        <AddressForm
          initialData={editingAddress}
          onSubmit={handleSubmit}
          onCancel={closeForm}
          isSubmitting={isSubmitting}
        />

        {(createMutation.isError || updateMutation.isError) && (
          <p className="mt-4 text-sm text-red-600">
            ذخیره آدرس با خطا مواجه شد. لطفاً اطلاعات را بررسی و دوباره تلاش کن.
          </p>
        )}
      </AddressModal>

      {addresses.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 bg-zinc-50 px-5 py-12 text-center">
          <MapPin size={32} className="mx-auto mb-3 text-zinc-400" />

          <p className="font-medium text-zinc-800">هنوز آدرسی ثبت نکرده‌ای.</p>

          <p className="mt-2 text-sm text-zinc-500">
            برای ثبت سفارش، ابتدا یک آدرس اضافه کن.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {addresses.map((address) => (
            <AddressCard
              key={address.id}
              address={address}
              onEdit={openEditForm}
              onDelete={handleDelete}
              onSetDefault={handleSetDefault}
              isDeleting={
                deleteMutation.isPending &&
                deleteMutation.variables === address.id
              }
              isSettingDefault={
                defaultMutation.isPending &&
                defaultMutation.variables === address.id
              }
            />
          ))}
        </div>
      )}

      {(deleteMutation.isError || defaultMutation.isError) && (
        <p className="text-sm text-red-600">
          انجام عملیات با خطا مواجه شد. لطفاً دوباره تلاش کن.
        </p>
      )}
    </div>
  );
}
