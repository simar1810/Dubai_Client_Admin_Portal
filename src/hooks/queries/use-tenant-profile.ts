"use client";

import { useQuery } from "@tanstack/react-query";
import apiClient, { api } from "@/lib/api-client";
import type { Tenant } from "@/types/models";

export const tenantProfileKeys = {
  all: ["tenant", "profile"] as const,
  byId: (id: string) => [...tenantProfileKeys.all, id] as const,
};

export function useTenantProfile(tenantId: string | null, enabled: boolean) {
  return useQuery({
    queryKey: tenantId ? tenantProfileKeys.byId(tenantId) : tenantProfileKeys.all,
    queryFn: () => {
      if (!tenantId) throw new Error("tenantId required");
      return api<Tenant>(apiClient.get(`/api/v1/tenant/${tenantId}`));
    },
    enabled: Boolean(tenantId && enabled),
  });
}
