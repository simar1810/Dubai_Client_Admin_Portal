"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient, { api } from "@/lib/api-client";
import type { ClientWorkoutMapping } from "@/types/models";

export const workoutKeys = {
  all: ["workouts"] as const,
  mapping: (params: Record<string, unknown>) =>
    [...workoutKeys.all, "mapping", params] as const,
  progress: (params: Record<string, unknown>) =>
    [...workoutKeys.all, "progress", params] as const,
  stats: (params: Record<string, unknown>) =>
    [...workoutKeys.all, "stats", params] as const,
};

export function useWorkoutMapping(params: {
  workoutId?: string;
  date?: string;
  clientId?: string;
} = {}) {
  return useQuery({
    queryKey: workoutKeys.mapping(params),
    queryFn: () =>
      api<ClientWorkoutMapping>(
        apiClient.get("/api/v1/workout/mapping", { params })
      ),
    enabled: !!(params.workoutId || params.clientId),
  });
}

export function useWorkoutProgress(params: {
  clientId?: string;
  bestPR?: boolean;
} = {}) {
  return useQuery({
    queryKey: workoutKeys.progress(params),
    queryFn: () =>
      api<unknown>(
        apiClient.get("/api/v1/workout/progress", { params })
      ),
    enabled: !!params.clientId,
  });
}

export function useWorkoutStats(params: { clientId?: string } = {}) {
  return useQuery({
    queryKey: workoutKeys.stats(params),
    queryFn: () =>
      api<unknown>(
        apiClient.get("/api/v1/workout/stats", { params })
      ),
    enabled: !!params.clientId,
  });
}

export function useSaveWorkoutProgress() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: {
      date: string;
      workoutId?: string;
      exercises?: unknown[];
      isCompleted?: boolean | string;
      notes?: string;
    }) =>
      api<ClientWorkoutMapping>(
        apiClient.post("/api/v1/workout/mapping", data)
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: workoutKeys.all });
    },
  });
}
