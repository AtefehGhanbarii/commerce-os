import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createOrder, updateOrderStatus } from "../services/order-api";

import { orderKeys } from "./useOrders";

import type {
  CreateOrderInput,
  UpdateOrderStatusInput,
} from "../types/order.types";

// ثبت سفارش
export function useCreateOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateOrderInput) => createOrder(data),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: orderKeys.all,
      });
    },
  });
}

// تغییر وضعیت سفارش توسط ادمین
export function useUpdateOrderStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateOrderStatusInput }) =>
      updateOrderStatus(id, data),

    onSuccess: async (_, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: orderKeys.all,
        }),
        queryClient.invalidateQueries({
          queryKey: orderKeys.detail(variables.id),
        }),
      ]);
    },
  });
}
