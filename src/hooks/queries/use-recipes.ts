"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient, { api } from "@/lib/api-client";
import type { Recipe } from "@/types/models";

export const recipeKeys = {
  all: ["recipes"] as const,
  lists: () => [...recipeKeys.all, "list"] as const,
  list: (params: Record<string, unknown>) =>
    [...recipeKeys.lists(), params] as const,
  details: () => [...recipeKeys.all, "detail"] as const,
  detail: (id: string) => [...recipeKeys.details(), id] as const,
  alternatives: (id: string) =>
    [...recipeKeys.all, "alternatives", id] as const,
};

export function useRecipes(filters: {
  name?: string;
  type?: string;
} = {}) {
  return useQuery({
    queryKey: recipeKeys.list(filters),
    queryFn: () =>
      api<Recipe[] | { list: Recipe[] }>(
        apiClient.get("/api/v1/menu/list", {
          params: { type: "recipes", ...filters },
        })
      ),
    select: (data): Recipe[] =>
      Array.isArray(data)
        ? data
        : Array.isArray((data as { list?: Recipe[] })?.list)
          ? (data as { list: Recipe[] }).list
          : [],
  });
}

export function useRecipe(id: string) {
  return useQuery({
    queryKey: recipeKeys.detail(id),
    queryFn: () =>
      api<Recipe[]>(
        apiClient.get("/api/v1/menu/list", {
          params: { type: "recipes" },
        })
      ).then((recipes) => recipes.find((r) => r._id === id) ?? null),
    enabled: !!id,
  });
}

export function useAlternatives(recipeId: string) {
  return useQuery({
    queryKey: recipeKeys.alternatives(recipeId),
    queryFn: () =>
      api<Recipe[]>(
        apiClient.get(`/api/v1/menu/recipes/${recipeId}/alternatives`)
      ),
    enabled: !!recipeId,
  });
}

export function useAddRecipe() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Recipe>) =>
      api<Recipe>(apiClient.post("/api/v1/menu/list", data)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: recipeKeys.lists() });
    },
  });
}

export function useUpdateRecipe() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { menuId: string } & Partial<Recipe>) =>
      api<Recipe>(apiClient.put("/api/v1/menu/list", data)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: recipeKeys.all });
    },
  });
}

export function useDeleteRecipe() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (menuId: string) =>
      api<null>(
        apiClient.delete("/api/v1/menu/list", { data: { menuId } })
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: recipeKeys.lists() });
    },
  });
}

export function useBulkAddRecipes() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (items: Partial<Recipe>[]) =>
      api<Recipe[]>(apiClient.post("/api/v1/menu/list/bulk", { items })),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: recipeKeys.lists() });
    },
  });
}
