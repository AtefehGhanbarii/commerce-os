import { apiRequest } from "@/src/lib/api/client";
import type { ShippingMethod } from "./shipping-method-api";

export type ShippingMethodInput = {
  code: string;
  name: string;
  description?: string;
  carrier?: string;
  price: number;
  minDays?: number | null;
  maxDays?: number | null;
  isActive?: boolean;
  isDefault?: boolean;
  sortOrder?: number;
};

type Response<T> = { success: boolean; message?: string; data: T };

export function getAdminShippingMethods() {
  return apiRequest<Response<ShippingMethod[]>>("/shipping-methods/admin");
}
export function createAdminShippingMethod(data: ShippingMethodInput) {
  return apiRequest<Response<ShippingMethod>>("/shipping-methods/admin", {
    method: "POST",
    body: data,
  });
}
export function updateAdminShippingMethod(id: number, data: Partial<ShippingMethodInput>) {
  return apiRequest<Response<ShippingMethod>>(`/shipping-methods/admin/${id}`, {
    method: "PATCH",
    body: data,
  });
}
export function deactivateAdminShippingMethod(id: number) {
  return apiRequest<Response<ShippingMethod>>(`/shipping-methods/admin/${id}`, {
    method: "DELETE",
  });
}
