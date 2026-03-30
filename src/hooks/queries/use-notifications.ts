"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient, { api } from "@/lib/api-client";
import type { NotificationTemplate, NotificationLog } from "@/types/models";

export const notificationKeys = {
  all: ["notifications"] as const,
  data: () => [...notificationKeys.all, "data"] as const,
};

export function useNotifications() {
  return useQuery({
    queryKey: notificationKeys.data(),
    queryFn: () =>
      api<{ templates: NotificationTemplate[]; logs: NotificationLog[] }>(
        apiClient.get("/api/v1/admin/notifications")
      ),
  });
}

export function useSendNotification() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: {
      userId: string;
      channel: string;
      templateRef: string;
      payload?: Record<string, unknown>;
    }) =>
      api<NotificationLog>(
        apiClient.post("/api/v1/admin/notifications", data)
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.all });
    },
  });
}
