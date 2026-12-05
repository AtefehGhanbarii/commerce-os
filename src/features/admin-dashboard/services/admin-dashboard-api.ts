import { apiRequest } from "@/src/lib/api/client";

import type { AdminDashboardResponse } from "../types/admin-dashboard.types";

export function getAdminDashboard(): Promise<AdminDashboardResponse> {
  return apiRequest<AdminDashboardResponse>("/admin/dashboard");
}
