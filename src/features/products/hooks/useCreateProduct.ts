import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createProduct } from "../services/product-api";
import { productKeys } from "./useProducts";

import type { CreateProductInput } from "../types/product.types";

export function useCreateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (productData: CreateProductInput) => createProduct(productData),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: productKeys.all,
      });
    },
  });
}
