"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient, { api } from "@/lib/api-client";
import type { FormulaConfig } from "@/types/models";

export const formulaKeys = {
  all: ["formulas"] as const,
  lists: () => [...formulaKeys.all, "list"] as const,
};

export function useFormulas() {
  return useQuery({
    queryKey: formulaKeys.lists(),
    queryFn: () =>
      api<FormulaConfig[]>(apiClient.get("/api/v1/admin/formulas")),
  });
}

export function useAddFormula() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: {
      name: string;
      type: "BMR" | "TDEE" | "macros";
      config?: Record<string, unknown>;
      active?: boolean;
    }) => api<FormulaConfig>(apiClient.post("/api/v1/admin/formulas", data)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: formulaKeys.lists() });
    },
  });
}
