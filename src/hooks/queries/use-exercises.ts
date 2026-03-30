"use client";

import { useQuery } from "@tanstack/react-query";
import apiClient, { api } from "@/lib/api-client";
import type { PaginatedResponse } from "@/types/api";
import type { Exercise } from "@/types/models";

export const exerciseKeys = {
  all: ["exercises"] as const,
  lists: () => [...exerciseKeys.all, "list"] as const,
  list: (params: Record<string, unknown>) =>
    [...exerciseKeys.lists(), params] as const,
  search: (params: Record<string, unknown>) =>
    [...exerciseKeys.all, "search", params] as const,
};

export function useExercises(
  params: {
    page?: number;
    limit?: number;
    category?: string;
    bodyPart?: string;
    target?: string;
    equipment?: string;
    name?: string;
  } = {}
) {
  return useQuery({
    queryKey: exerciseKeys.list(params),
    queryFn: () =>
      api<{ exercises: Exercise[]; pagination: PaginatedResponse<Exercise>["pagination"] }>(
        apiClient.get("/api/v1/exercise/list", { params })
      ),
  });
}

export function useExerciseSearch(
  q: string,
  filters: {
    category?: string;
    bodyPart?: string;
    target?: string;
    equipment?: string;
    difficulty?: string;
  } = {}
) {
  return useQuery({
    queryKey: exerciseKeys.search({ q, ...filters }),
    queryFn: () =>
      api<Exercise[]>(
        apiClient.get("/api/v1/exercise/search", {
          params: { q, ...filters },
        })
      ),
    enabled: q.length > 0,
  });
}
