"use client";

import { useQuery } from "@tanstack/react-query";
import apiClient, { api } from "@/lib/api-client";
import type { PaginationMeta } from "@/types/api";
import type { ApprovalLog, NotificationLog } from "@/types/models";

export const logKeys = {
  all: ["logs"] as const,
  list: (params: Record<string, unknown>) =>
    [...logKeys.all, "list", params] as const,
};

export function useLogs(
  page = 1,
  limit = 20,
  type?: "approval" | "notification"
) {
  return useQuery({
    queryKey: logKeys.list({ page, limit, type }),
    queryFn: () =>
      api<{
        approvalLogs: ApprovalLog[];
        notificationLogs: NotificationLog[];
        pagination: PaginationMeta;
      }>(
        apiClient.get("/api/v1/admin/logs", {
          params: { page, limit, type },
        })
      ),
  });
}
