import { useQuery } from "@tanstack/react-query";

import { getAnalytics } from "../services/analytics-api";
import type { AnalyticsParams } from "../types/analytics.types";

export const analyticsKeys = {
  all: ["analytics"] as const,

  report: (params: AnalyticsParams) => [...analyticsKeys.all, params] as const,
};

export function useAnalytics(params: AnalyticsParams) {
  return useQuery({
    queryKey: analyticsKeys.report(params),
    queryFn: () => getAnalytics(params),
    enabled: Boolean(params.from && params.to),
    staleTime: 60 * 1000,
  });
}
