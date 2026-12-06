import { useQuery } from "@tanstack/react-query";

import {
  getOrders,
  getOrderById,
  getAdminOrders,
  getAdminOrderById,
  getOrderStats,
} from "../services/order-api";

import type {
  GetAdminOrdersParams,
  GetOrdersParams,
} from "../types/order.types";

export const orderKeys = {
  all: ["orders"] as const,

  lists: () => [...orderKeys.all, "list"] as const,
  list: (params: GetOrdersParams = {}) =>
    [...orderKeys.lists(), params] as const,

  stats: () => [...orderKeys.all, "stats"] as const,

  details: () => [...orderKeys.all, "detail"] as const,
  detail: (id: number) => [...orderKeys.details(), id] as const,

  adminLists: () => [...orderKeys.all, "admin-list"] as const,
  adminList: (params: GetAdminOrdersParams = {}) =>
    [...orderKeys.adminLists(), params] as const,

  adminDetails: () => [...orderKeys.all, "admin-detail"] as const,
  adminDetail: (id: number) => [...orderKeys.adminDetails(), id] as const,
};

// سفارش‌های کاربر
export function useOrders(params: GetOrdersParams = {}) {
  return useQuery({
    queryKey: orderKeys.list(params),
    queryFn: () => getOrders(params),
    staleTime: 60 * 1000,
  });
}

// جزئیات سفارش کاربر
export function useOrder(id: number) {
  return useQuery({
    queryKey: orderKeys.detail(id),
    queryFn: () => getOrderById(id),
    enabled: Number.isInteger(id) && id > 0,
  });
}

// سفارش‌های ادمین
export function useAdminOrders(params: GetAdminOrdersParams = {}) {
  return useQuery({
    queryKey: orderKeys.adminList(params),
    queryFn: () => getAdminOrders(params),
    staleTime: 30 * 1000,
  });
}

// جزئیات سفارش ادمین
export function useAdminOrder(id: number) {
  return useQuery({
    queryKey: orderKeys.adminDetail(id),
    queryFn: () => getAdminOrderById(id),
    enabled: Number.isInteger(id) && id > 0,
    staleTime: 30 * 1000,
  });
}

// آمار سفارش‌های کاربر
export function useOrderStats() {
  return useQuery({
    queryKey: orderKeys.stats(),
    queryFn: getOrderStats,
    staleTime: 60 * 1000,
  });
}
