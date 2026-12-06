import { apiRequest } from "@/src/lib/api/client";

import type {
  CreateOrderInput,
  GetAdminOrdersParams,
  GetOrdersParams,
  OrderResponse,
  OrdersResponse,
  OrderStatsResponse,
  UpdateOrderStatusInput,
} from "../types/order.types";

// ثبت سفارش
export function createOrder(data: CreateOrderInput): Promise<OrderResponse> {
  return apiRequest<OrderResponse>("/orders", {
    method: "POST",
    body: data,
  });
}

// دریافت سفارش‌های کاربر
export function getOrders(
  params: GetOrdersParams = {},
): Promise<OrdersResponse> {
  const queryParams = new URLSearchParams();

  if (params.page) queryParams.set("page", String(params.page));
  if (params.limit) queryParams.set("limit", String(params.limit));
  if (params.status) queryParams.set("status", params.status);

  const query = queryParams.toString();
  return apiRequest<OrdersResponse>(`/orders${query ? `?${query}` : ""}`);
}

// دریافت جزئیات یک سفارش کاربر
export function getOrderById(id: number): Promise<OrderResponse> {
  return apiRequest<OrderResponse>(`/orders/${id}`);
}

// دریافت آمار سفارش‌های کاربر
export function getOrderStats(): Promise<OrderStatsResponse> {
  return apiRequest<OrderStatsResponse>("/orders/stats");
}

// دریافت همه سفارش‌ها برای ادمین
export function getAdminOrders(
  params: GetAdminOrdersParams = {},
): Promise<OrdersResponse> {
  const queryParams = new URLSearchParams();

  if (params.page) queryParams.set("page", String(params.page));
  if (params.limit) queryParams.set("limit", String(params.limit));
  if (params.status) queryParams.set("status", params.status);
  if (params.paymentStatus) {
    queryParams.set("paymentStatus", params.paymentStatus);
  }

  const query = queryParams.toString();
  return apiRequest<OrdersResponse>(
    `/orders/admin/all${query ? `?${query}` : ""}`,
  );
}

// دریافت جزئیات سفارش برای ادمین
export function getAdminOrderById(id: number): Promise<OrderResponse> {
  return apiRequest<OrderResponse>(`/orders/admin/${id}`);
}

// تغییر وضعیت سفارش توسط ادمین
export function updateOrderStatus(
  id: number,
  data: UpdateOrderStatusInput,
): Promise<OrderResponse> {
  return apiRequest<OrderResponse>(`/orders/admin/${id}/status`, {
    method: "PATCH",
    body: data,
  });
}
