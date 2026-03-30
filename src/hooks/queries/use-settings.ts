"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient, { api } from "@/lib/api-client";
import type { TenantSettings } from "@/types/models";

export const settingsKeys = {
  all: ["settings"] as const,
  tenant: () => [...settingsKeys.all, "tenant"] as const,
};

export function useTenantSettings() {
  return useQuery({
    queryKey: settingsKeys.tenant(),
    queryFn: () =>
      api<TenantSettings>(apiClient.get("/api/v1/admin/settings")),
  });
}

export function useUpdateSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<TenantSettings>) =>
      api<TenantSettings>(apiClient.put("/api/v1/admin/settings", data)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: settingsKeys.all });
    },
  });
}
