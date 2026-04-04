"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useTenantStore } from "@/stores/tenant-store";
import apiClient, { api, multipartAxiosConfig } from "@/lib/api-client";
import type { MealPlanInput } from "@/lib/validations/meal-plan";
import type { MealPlanTemplate, PlanAssignment } from "@/types/models";

function appendPlanMultipartFormData(formData: FormData, plan: object): void {
  formData.append("plan", JSON.stringify(plan));
}

export type AddPlanPayload = {
  plan: MealPlanInput;
  image: File;
};

export type UpdatePlanPayload = {
  planId: string;
  imageFile?: File;
} & Partial<MealPlanTemplate>;

/** `GET /api/v1/menu/list?type=templates` — same envelope as recipes list. */
type MenuListTemplatesPayload =
  | MealPlanTemplate[]
  | { list?: MealPlanTemplate[]; templates?: MealPlanTemplate[]; recipes?: unknown[] };

export function templatesFromMenuListData(data: unknown): MealPlanTemplate[] {
  if (Array.isArray(data)) {
    return data as MealPlanTemplate[];
  }
  if (data && typeof data === "object") {
    const o = data as { list?: unknown; templates?: unknown };
    if (Array.isArray(o.list)) {
      return o.list as MealPlanTemplate[];
    }
    if (Array.isArray(o.templates)) {
      return o.templates as MealPlanTemplate[];
    }
  }
  return [];
}

export const mealPlanKeys = {
  all: ["meal-plans"] as const,
  lists: () => [...mealPlanKeys.all, "list"] as const,
  list: (params?: Record<string, unknown>) =>
    [...mealPlanKeys.lists(), params] as const,
  details: () => [...mealPlanKeys.all, "detail"] as const,
  detail: (id: string) => [...mealPlanKeys.details(), id] as const,
};

export function useMealPlans() {
  const tenantId = useTenantStore((s) => s.tenantId);
  return useQuery({
    queryKey: [...mealPlanKeys.lists(), tenantId],
    queryFn: () =>
      api<MealPlanTemplate[]>(apiClient.get("/api/v1/menu/plans")),
    enabled: !!tenantId,
  });
}

/** Templates returned by `GET /api/v1/menu/list?type=templates` (uses `X-Tenant-Id` from the API client). */
export function useMenuListTemplates() {
  const tenantId = useTenantStore((s) => s.tenantId);
  return useQuery({
    queryKey: [...mealPlanKeys.all, "menu-list", "templates", tenantId],
    queryFn: () =>
      api<MenuListTemplatesPayload>(
        apiClient.get("/api/v1/menu/list", {
          params: { type: "templates" },
        })
      ),
    select: (data): MealPlanTemplate[] => templatesFromMenuListData(data),
    enabled: !!tenantId,
  });
}

export function useMealPlan(id: string) {
  const tenantId = useTenantStore((s) => s.tenantId);
  return useQuery({
    queryKey: [...mealPlanKeys.detail(id), tenantId],
    queryFn: () =>
      api<MealPlanTemplate[]>(apiClient.get("/api/v1/menu/plans")).then(
        (plans) => plans.find((p) => p._id === id) ?? null
      ),
    enabled: !!id && !!tenantId,
  });
}

export function useAddPlan() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ plan, image }: AddPlanPayload) => {
      const fd = new FormData();
      appendPlanMultipartFormData(fd, plan);
      fd.append("image", image);
      return api<MealPlanTemplate>(
        apiClient.post("/api/v1/menu/plans", fd, multipartAxiosConfig)
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: mealPlanKeys.all });
    },
  });
}

export function useUpdatePlan() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: UpdatePlanPayload) => {
      const { planId, imageFile, ...rest } = data;
      if (imageFile) {
        const fd = new FormData();
        appendPlanMultipartFormData(fd, { planId, ...rest });
        fd.append("image", imageFile);
        return api<MealPlanTemplate>(
          apiClient.put("/api/v1/menu/plans", fd, multipartAxiosConfig)
        );
      }
      return api<MealPlanTemplate>(
        apiClient.put("/api/v1/menu/plans", { planId, ...rest })
      );
    },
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
      queryClient.invalidateQueries({ queryKey: mealPlanKeys.all });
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
      queryClient.invalidateQueries({ queryKey: mealPlanKeys.all });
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
