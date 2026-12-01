import { useQuery } from "@tanstack/react-query";

import { getBrands } from "../services/brand-api";

export const brandKeys = {
  all: ["brands"] as const,
  lists: () => [...brandKeys.all, "list"] as const,
};

export function useBrands() {
  return useQuery({
    queryKey: brandKeys.lists(),
    queryFn: getBrands,
    staleTime: 5 * 60 * 1000,
  });
}
