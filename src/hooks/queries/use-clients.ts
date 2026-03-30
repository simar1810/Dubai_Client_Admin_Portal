"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient, { api } from "@/lib/api-client";
import type { PaginatedResponse } from "@/types/api";
import type { User } from "@/types/models";

export const clientKeys = {
  all: ["clients"] as const,
  lists: () => [...clientKeys.all, "list"] as const,
  list: (params: Record<string, unknown>) =>
    [...clientKeys.lists(), params] as const,
  details: () => [...clientKeys.all, "detail"] as const,
  detail: (id: string) => [...clientKeys.details(), id] as const,
};

export function useClients(page = 1, limit = 20) {
  return useQuery({
    queryKey: clientKeys.list({ page, limit }),
    queryFn: () =>
      api<PaginatedResponse<User>>(
        apiClient.get("/api/v1/admin/users", { params: { page, limit } })
      ),
  });
}

export function useAddClient() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: {
      phone: string;
      countryCode: string;
      name?: string;
      email?: string;
      type?: string;
    }) => api<User>(apiClient.post("/api/v1/admin/users", data)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: clientKeys.lists() });
    },
  });
}

export function useUpdateClient() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { userId: string } & Partial<User>) =>
      api<User>(apiClient.put("/api/v1/admin/users", data)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: clientKeys.all });
    },
  });
}

export function useDeleteClient() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) =>
      api<null>(
        apiClient.delete("/api/v1/admin/users", { data: { userId } })
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: clientKeys.lists() });
    },
  });
}
