"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient, { api } from "@/lib/api-client";
import type { MealPlanTemplate, PlanAssignment } from "@/types/models";

export const mealPlanKeys = {
  all: ["meal-plans"] as const,
  lists: () => [...mealPlanKeys.all, "list"] as const,
  list: (params?: Record<string, unknown>) =>
    [...mealPlanKeys.lists(), params] as const,
  details: () => [...mealPlanKeys.all, "detail"] as const,
  detail: (id: string) => [...mealPlanKeys.details(), id] as const,
};

export function useMealPlans() {
  return useQuery({
    queryKey: mealPlanKeys.lists(),
    queryFn: () =>
      api<MealPlanTemplate[]>(apiClient.get("/api/v1/menu/plans")),
  });
}

export function useMealPlan(id: string) {
  return useQuery({
    queryKey: mealPlanKeys.detail(id),
    queryFn: () =>
      api<MealPlanTemplate[]>(apiClient.get("/api/v1/menu/plans")).then(
        (plans) => plans.find((p) => p._id === id) ?? null
      ),
    enabled: !!id,
  });
}

export function useAddPlan() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<MealPlanTemplate>) =>
      api<MealPlanTemplate>(apiClient.post("/api/v1/menu/plans", data)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: mealPlanKeys.lists() });
    },
  });
}

export function useUpdatePlan() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { planId: string } & Partial<MealPlanTemplate>) =>
      api<MealPlanTemplate>(apiClient.put("/api/v1/menu/plans", data)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: mealPlanKeys.all });
    },
  });
}

export function useDeletePlan() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (planId: string) =>
      api<null>(
        apiClient.delete("/api/v1/menu/plans", { data: { planId } })
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: mealPlanKeys.lists() });
    },
  });
}

export function useBulkUpdatePricing() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (pricing: Record<string, Record<string, number>>) =>
      api<unknown>(
        apiClient.patch("/api/v1/menu/plans/bulk-pricing", { pricing })
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: mealPlanKeys.lists() });
    },
  });
}

export function useAssignPlan() {
  return useMutation({
    mutationFn: ({
      userId,
      ...data
    }: {
      userId: string;
      templateId?: string;
      planSnapshot?: Record<string, unknown>;
      startDate: string;
      endDate: string;
    }) =>
      api<PlanAssignment>(
        apiClient.post(`/api/v1/users/${userId}/meal-plans`, data)
      ),
  });
}
