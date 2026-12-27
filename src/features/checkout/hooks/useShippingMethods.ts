import { useQuery } from "@tanstack/react-query";
import { getShippingMethods } from "../services/shipping-method-api";

export const shippingMethodKeys = {
  all: ["shipping-methods"] as const,
};

export function useShippingMethods() {
  return useQuery({
    queryKey: shippingMethodKeys.all,
    queryFn: getShippingMethods,
    staleTime: 5 * 60 * 1000,
  });
}
