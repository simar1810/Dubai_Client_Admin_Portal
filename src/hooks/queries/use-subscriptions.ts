"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient, { api } from "@/lib/api-client";
import type { PaginatedResponse } from "@/types/api";
import type { Subscription } from "@/types/models";

export const subscriptionKeys = {
  all: ["subscriptions"] as const,
  lists: () => [...subscriptionKeys.all, "list"] as const,
  list: (params: Record<string, unknown>) =>
    [...subscriptionKeys.lists(), params] as const,
};

export function useSubscriptions(page = 1, limit = 20) {
  return useQuery({
    queryKey: subscriptionKeys.list({ page, limit }),
    queryFn: () =>
      api<PaginatedResponse<Subscription>>(
        apiClient.get("/api/v1/admin/subscriptions", {
          params: { page, limit },
        })
      ),
  });
}

export function useUpdateSubscription() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { subscriptionId: string; status?: string }) =>
      api<Subscription>(
        apiClient.put("/api/v1/admin/subscriptions", data)
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: subscriptionKeys.lists(),
      });
    },
  });
}
