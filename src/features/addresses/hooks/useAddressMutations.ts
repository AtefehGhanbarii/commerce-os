import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  createAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
} from "../services/address-api";

import { addressKeys } from "./useAddresses";

import type { AddressInput, UpdateAddressInput } from "../types/address.types";

export function useCreateAddress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: AddressInput) => createAddress(data),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: addressKeys.all,
      });
    },
  });
}

export function useUpdateAddress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateAddressInput }) =>
      updateAddress(id, data),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: addressKeys.all,
      });
    },
  });
}

export function useSetDefaultAddress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => setDefaultAddress(id),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: addressKeys.all,
      });
    },
  });
}

export function useDeleteAddress() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteAddress(id),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: addressKeys.all,
      });
    },
  });
}
