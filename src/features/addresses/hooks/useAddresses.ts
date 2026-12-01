import { useQuery } from "@tanstack/react-query";

import { getAddresses, getAddressById } from "../services/address-api";

export const addressKeys = {
  all: ["addresses"] as const,
  lists: () => [...addressKeys.all, "list"] as const,
  details: () => [...addressKeys.all, "detail"] as const,
  detail: (id: number) => [...addressKeys.details(), id] as const,
};

export function useAddresses() {
  return useQuery({
    queryKey: addressKeys.lists(),
    queryFn: getAddresses,
    staleTime: 5 * 60 * 1000,
  });
}

export function useAddress(id: number) {
  return useQuery({
    queryKey: addressKeys.detail(id),
    queryFn: () => getAddressById(id),
    enabled: Number.isInteger(id) && id > 0,
  });
}
