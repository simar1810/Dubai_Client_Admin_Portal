"use client";

import { useQuery } from "@tanstack/react-query";
import apiClient, { api } from "@/lib/api-client";
import type { ReportsData, AnalyticsData } from "@/types/models";

export const reportKeys = {
  all: ["reports"] as const,
  reports: () => [...reportKeys.all, "reports"] as const,
  analytics: () => [...reportKeys.all, "analytics"] as const,
};

export function useReports() {
  return useQuery({
    queryKey: reportKeys.reports(),
    queryFn: () =>
      api<ReportsData>(apiClient.get("/api/v1/admin/reports")),
  });
}

export function useAnalytics() {
  return useQuery({
    queryKey: reportKeys.analytics(),
    queryFn: () =>
      api<AnalyticsData>(apiClient.get("/api/v1/admin/analytics")),
  });
}
