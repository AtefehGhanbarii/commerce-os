import { useQuery } from "@tanstack/react-query";

import { getCustomers, getCustomerDetails } from "../services/customer-api";

import type { GetCustomersParams } from "../types/customer.types";

export const customerKeys = {
  all: ["customers"] as const,

  lists: () => [...customerKeys.all, "list"] as const,

  list: (params: GetCustomersParams = {}) =>
    [...customerKeys.lists(), params] as const,

  details: () => [...customerKeys.all, "detail"] as const,

  detail: (id: number, page: number, limit: number) =>
    [...customerKeys.details(), id, page, limit] as const,
};

export function useCustomers(params: GetCustomersParams = {}) {
  return useQuery({
    queryKey: customerKeys.list(params),
    queryFn: () => getCustomers(params),
    staleTime: 30 * 1000,
  });
}

export function useCustomerDetails(customerId: number, page = 1, limit = 10) {
  return useQuery({
    queryKey: customerKeys.detail(customerId, page, limit),
    queryFn: () => getCustomerDetails(customerId, { page, limit }),
    enabled: Number.isInteger(customerId) && customerId > 0,
    staleTime: 30 * 1000,
  });
}
