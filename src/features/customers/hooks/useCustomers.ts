import { useQuery } from "@tanstack/react-query";

import { getCustomers } from "../services/customer-api";
import type { GetCustomersParams } from "../types/customer.types";

export const customerKeys = {
  all: ["customers"] as const,

  lists: () => [...customerKeys.all, "list"] as const,

  list: (params: GetCustomersParams = {}) =>
    [...customerKeys.lists(), params] as const,
};

export function useCustomers(params: GetCustomersParams = {}) {
  return useQuery({
    queryKey: customerKeys.list(params),
    queryFn: () => getCustomers(params),
    staleTime: 30 * 1000,
  });
}
