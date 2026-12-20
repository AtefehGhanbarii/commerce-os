import { apiRequest } from "@/src/lib/api/client";

import type {
  CustomersResponse,
  GetCustomersParams,
} from "../types/customer.types";

export function getCustomers(
  params: GetCustomersParams = {},
): Promise<CustomersResponse> {
  const queryParams = new URLSearchParams();

  if (params.page) {
    queryParams.set("page", String(params.page));
  }

  if (params.limit) {
    queryParams.set("limit", String(params.limit));
  }

  if (params.search) {
    queryParams.set("search", params.search);
  }

  const query = queryParams.toString();

  return apiRequest<CustomersResponse>(
    `/admin/customers${query ? `?${query}` : ""}`,
  );
}
