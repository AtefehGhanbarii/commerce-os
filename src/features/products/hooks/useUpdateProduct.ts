import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateProduct } from "../services/product-api";
import { productKeys } from "./useProducts";
import type { UpdateProductInput } from "../types/product.types";

export function useUpdateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      productData,
    }: {
      id: number;
      productData: UpdateProductInput;
    }) => updateProduct(id, productData),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: productKeys.all,
      });
    },
  });
}
