"use client";

import { useQuery } from "@tanstack/react-query";
import apiClient, { api } from "@/lib/api-client";
import type { DashboardData } from "@/types/models";

export const dashboardKeys = {
  all: ["dashboard"] as const,
  data: () => [...dashboardKeys.all, "data"] as const,
};

export function useDashboard() {
  return useQuery({
    queryKey: dashboardKeys.data(),
    queryFn: () =>
      api<DashboardData>(apiClient.get("/api/v1/admin/dashboard")),
  });
}
