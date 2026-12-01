import { apiRequest } from "@/src/lib/api/client";

import type {
  Address,
  AddressInput,
  UpdateAddressInput,
  ApiResponse,
  DeleteAddressResult,
} from "../types/address.types";

// دریافت لیست آدرس‌های کاربر
export function getAddresses(): Promise<ApiResponse<Address[]>> {
  return apiRequest<ApiResponse<Address[]>>("/addresses");
}

// دریافت یک آدرس
export function getAddressById(id: number): Promise<ApiResponse<Address>> {
  return apiRequest<ApiResponse<Address>>(`/addresses/${id}`);
}

// ثبت آدرس جدید
export function createAddress(
  data: AddressInput,
): Promise<ApiResponse<Address>> {
  return apiRequest<ApiResponse<Address>>("/addresses", {
    method: "POST",
    body: data,
  });
}

// ویرایش آدرس
export function updateAddress(
  id: number,
  data: UpdateAddressInput,
): Promise<ApiResponse<Address>> {
  return apiRequest<ApiResponse<Address>>(`/addresses/${id}`, {
    method: "PATCH",
    body: data,
  });
}

// انتخاب آدرس پیش‌فرض
export function setDefaultAddress(id: number): Promise<ApiResponse<Address>> {
  return apiRequest<ApiResponse<Address>>(`/addresses/${id}/default`, {
    method: "PATCH",
  });
}

// حذف آدرس
export function deleteAddress(
  id: number,
): Promise<ApiResponse<DeleteAddressResult>> {
  return apiRequest<ApiResponse<DeleteAddressResult>>(`/addresses/${id}`, {
    method: "DELETE",
  });
}
