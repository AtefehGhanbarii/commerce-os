import { apiRequest } from "@/src/lib/api/client";

import type {
  AnalyticsParams,
  AnalyticsResponse,
} from "../types/analytics.types";

export async function getAnalytics(
  params: AnalyticsParams,
): Promise<AnalyticsResponse> {
  const searchParams = new URLSearchParams({
    from: params.from,
    to: params.to,
    granularity: params.granularity ?? "day",
  });

  return apiRequest<AnalyticsResponse>(
    `/admin/analytics?${searchParams.toString()}`,
  );
}
