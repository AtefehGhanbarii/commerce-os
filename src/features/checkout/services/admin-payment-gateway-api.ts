import { apiRequest } from "@/src/lib/api/client";

export type PaymentProvider =
  | "MOCK" | "ZARINPAL" | "ZIBAL" | "IDPAY" | "MELLAT"
  | "SAMAN" | "SADAD" | "PASARGAD" | "PARSIAN" | "IRANKISH" | "MANUAL";

export interface PaymentGatewayConfig {
  id: number;
  code: string;
  displayName: string;
  provider: PaymentProvider;
  environment: "SANDBOX" | "PRODUCTION";
  isActive: boolean;
  isDefault: boolean;
  sortOrder: number;
  hasCredentials: boolean;
  supported: boolean;
}

export interface PaymentGatewayInput {
  code: string;
  displayName: string;
  provider: PaymentProvider;
  environment: "SANDBOX" | "PRODUCTION";
  isActive: boolean;
  isDefault: boolean;
  sortOrder: number;
  credentials?: Record<string, string>;
}

type Response<T> = { success: boolean; message?: string; data: T };

export function getAdminPaymentGateways() {
  return apiRequest<Response<PaymentGatewayConfig[]>>("/admin/payment-gateways");
}

export function createAdminPaymentGateway(data: PaymentGatewayInput) {
  return apiRequest<Response<PaymentGatewayConfig>>("/admin/payment-gateways", {
    method: "POST",
    body: data,
  });
}

export function updateAdminPaymentGateway(id: number, data: Partial<PaymentGatewayInput>) {
  return apiRequest<Response<PaymentGatewayConfig>>(`/admin/payment-gateways/${id}`, {
    method: "PATCH",
    body: data,
  });
}
