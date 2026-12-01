import { useMutation, useQueryClient } from "@tanstack/react-query";

import { deleteProduct } from "../services/product-api";
import { productKeys } from "./useProducts";

export function useDeleteProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteProduct(id),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: productKeys.all,
      });
    },
  });
}
