import { useQuery } from "@tanstack/react-query";

import { getProducts } from "../services/product-api";
import type { GetProductsParams } from "../types/product.types";

export const productKeys = {
  all: ["products"] as const,

  lists: () => [...productKeys.all, "list"] as const,

  list: (params: GetProductsParams) =>
    [...productKeys.lists(), params] as const,
};

export function useProducts(params: GetProductsParams = {}) {
  return useQuery({
    queryKey: productKeys.list(params),
    queryFn: () => getProducts(params),
  });
}
