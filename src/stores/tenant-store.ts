"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface TenantState {
  tenantId: string | null;
  tenantName: string | null;
  /** Product/company brand label from tenant API */
  tenantBrand: string | null;
  /** ISO 4217 code from tenant profile; null until synced */
  currency: string | null;
  setTenant: (
    id: string,
    name: string,
    currency?: string | null,
    brand?: string | null
  ) => void;
  setTenantCurrency: (code: string | null) => void;
  clearTenant: () => void;
}

export const useTenantStore = create<TenantState>()(
  persist(
    (set, get) => ({
      tenantId: null,
      tenantName: null,
      tenantBrand: null,
      currency: null,
      setTenant: (id, name, currency, brand) =>
        set(() => {
          const prevId = get().tenantId;
          const idChanged = prevId !== id;
          return {
            tenantId: id,
            tenantName: name,
            ...(brand !== undefined
              ? { tenantBrand: brand }
              : idChanged
                ? { tenantBrand: null }
                : {}),
            ...(currency !== undefined
              ? { currency }
              : idChanged
                ? { currency: null }
                : {}),
          };
        }),
      setTenantCurrency: (code) => set({ currency: code }),
      clearTenant: () =>
        set({
          tenantId: null,
          tenantName: null,
          tenantBrand: null,
          currency: null,
        }),
    }),
    { name: "nutrichef-tenant" }
  )
);
