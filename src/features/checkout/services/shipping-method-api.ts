import { apiRequest } from "@/src/lib/api/client";

export interface ShippingMethod {
  id: number;
  code: string;
  name: string;
  description: string | null;
  carrier: string | null;
  price: number;
  minDays: number | null;
  maxDays: number | null;
  isDefault: boolean;
  isActive?: boolean;
  sortOrder?: number;
}

interface ShippingMethodsResponse {
  success: boolean;
  data: ShippingMethod[];
}

export function getShippingMethods(): Promise<ShippingMethodsResponse> {
  return apiRequest<ShippingMethodsResponse>("/shipping-methods");
}
