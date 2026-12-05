import { useQuery } from "@tanstack/react-query";

import { getAdminDashboard } from "../services/admin-dashboard-api";

export const adminDashboardKeys = {
  all: ["admin-dashboard"] as const,
};

export function useAdminDashboard() {
  return useQuery({
    queryKey: adminDashboardKeys.all,
    queryFn: getAdminDashboard,
    staleTime: 30 * 1000,
  });
}
