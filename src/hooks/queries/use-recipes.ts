"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useTenantStore } from "@/stores/tenant-store";
import apiClient, { api, multipartAxiosConfig } from "@/lib/api-client";
import type { RecipeInput } from "@/lib/validations/recipe";
import type { Recipe } from "@/types/models";

function appendMenuRecipeFormData(formData: FormData, recipe: object): void {
  formData.append("recipe", JSON.stringify(recipe));
}

export type AddRecipePayload = {
  recipe: RecipeInput;
  image: File;
};

export type UpdateRecipePayload = {
  menuId: string;
  imageFile?: File;
} & Partial<Recipe>;

/** Backend `GET /api/v1/menu/list?type=recipes` returns `data: { recipes, templates }`; older clients may use `list` or a bare array. */
type MenuListRecipesPayload =
  | Recipe[]
  | { list: Recipe[] }
  | { recipes: Recipe[]; templates?: unknown[] };

function recipesFromMenuListData(data: unknown): Recipe[] {
  if (Array.isArray(data)) {
    return data as Recipe[];
  }
  if (data && typeof data === "object") {
    const o = data as { list?: unknown; recipes?: unknown };
    if (Array.isArray(o.list)) {
      return o.list as Recipe[];
    }
    if (Array.isArray(o.recipes)) {
      return o.recipes as Recipe[];
    }
  }
  return [];
}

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
  const tenantId = useTenantStore((s) => s.tenantId);
  return useQuery({
    queryKey: [...recipeKeys.list(filters), tenantId],
    queryFn: () =>
      api<MenuListRecipesPayload>(
        apiClient.get("/api/v1/menu/list", {
          params: { type: "recipes", ...filters },
        })
      ),
    select: (data): Recipe[] => recipesFromMenuListData(data),
    enabled: !!tenantId,
  });
}

export function useRecipe(id: string) {
  const tenantId = useTenantStore((s) => s.tenantId);
  return useQuery({
    queryKey: [...recipeKeys.detail(id), tenantId],
    queryFn: () =>
      api<MenuListRecipesPayload>(
        apiClient.get("/api/v1/menu/list", {
          params: { type: "recipes" },
        })
      ).then((data) => {
        const list = recipesFromMenuListData(data);
        return list.find((r) => r._id === id) ?? null;
      }),
    enabled: !!id && !!tenantId,
  });
}

export function useAlternatives(recipeId: string) {
  const tenantId = useTenantStore((s) => s.tenantId);
  return useQuery({
    queryKey: [...recipeKeys.alternatives(recipeId), tenantId],
    queryFn: () =>
      api<Recipe[]>(
        apiClient.get(`/api/v1/menu/recipes/${recipeId}/alternatives`)
      ),
    enabled: !!recipeId && !!tenantId,
  });
}

export function useAddRecipe() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ recipe, image }: AddRecipePayload) => {
      const fd = new FormData();
      appendMenuRecipeFormData(fd, { ...recipe, media: recipe.media ?? [] });
      fd.append("image", image);
      return api<Recipe>(
        apiClient.post("/api/v1/menu/list", fd, multipartAxiosConfig)
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: recipeKeys.lists() });
    },
  });
}

export function useUpdateRecipe() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: UpdateRecipePayload) => {
      const { menuId, imageFile, ...rest } = data;
      if (imageFile) {
        const fd = new FormData();
        appendMenuRecipeFormData(fd, { menuId, ...rest });
        fd.append("image", imageFile);
        return api<Recipe>(
          apiClient.put("/api/v1/menu/list", fd, multipartAxiosConfig)
        );
      }
      return api<Recipe>(apiClient.put("/api/v1/menu/list", { menuId, ...rest }));
    },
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

/** JSON bulk create does not send per-row images; not suitable if the API requires an image for each recipe. */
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
