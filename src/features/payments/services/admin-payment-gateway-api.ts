import { apiRequest } from "@/src/lib/api/client";

export type PaymentGatewayEnvironment = "SANDBOX" | "PRODUCTION";

export type PaymentGatewayConfig = {
  id: number;
  code: string;
  displayName: string;
  provider: "MOCK" | "ZARINPAL" | "ZIBAL" | "IDPAY" | "MELLAT" | "SAMAN" | "SADAD" | "PASARGAD" | "PARSIAN" | "IRANKISH";
  environment: PaymentGatewayEnvironment;
  isActive: boolean;
  isDefault: boolean;
  hasCredentials: boolean;
  settings: Record<string, unknown> | null;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
};

export type PaymentGatewayInput = {
  code: string;
  displayName: string;
  provider: "MOCK" | "ZARINPAL";
  environment: PaymentGatewayEnvironment;
  isActive: boolean;
  isDefault: boolean;
  sortOrder: number;
  credentials?: { mockSecret?: string; merchantId?: string };
};

type ApiResponse<T> = {
  success: boolean;
  message?: string;
  data: T;
};

export function getAdminPaymentGateways() {
  return apiRequest<ApiResponse<PaymentGatewayConfig[]>>("/admin/payment-gateways");
}

export function createAdminPaymentGateway(data: PaymentGatewayInput) {
  return apiRequest<ApiResponse<PaymentGatewayConfig>>("/admin/payment-gateways", {
    method: "POST",
    body: data,
  });
}

export function updateAdminPaymentGateway(
  id: number,
  data: Partial<Omit<PaymentGatewayInput, "code" | "provider">>,
) {
  return apiRequest<ApiResponse<PaymentGatewayConfig>>(
    `/admin/payment-gateways/${id}`,
    { method: "PATCH", body: data },
  );
}
