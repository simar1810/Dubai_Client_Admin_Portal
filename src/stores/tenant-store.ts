"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface TenantState {
  tenantId: string | null;
  tenantName: string | null;
  /** ISO 4217 code from tenant profile; null until synced */
  currency: string | null;
  setTenant: (id: string, name: string, currency?: string | null) => void;
  setTenantCurrency: (code: string | null) => void;
  clearTenant: () => void;
}

export const useTenantStore = create<TenantState>()(
  persist(
    (set, get) => ({
      tenantId: null,
      tenantName: null,
      currency: null,
      setTenant: (id, name, currency) =>
        set(() => {
          const prevId = get().tenantId;
          const idChanged = prevId !== id;
          return {
            tenantId: id,
            tenantName: name,
            ...(currency !== undefined
              ? { currency }
              : idChanged
                ? { currency: null }
                : {}),
          };
        }),
      setTenantCurrency: (code) => set({ currency: code }),
      clearTenant: () =>
        set({ tenantId: null, tenantName: null, currency: null }),
    }),
    { name: "nutrichef-tenant" }
  )
);
