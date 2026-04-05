"use client";

import { useEffect } from "react";
import { useTenantProfile } from "@/hooks/queries/use-tenant-profile";
import { useAuthStore } from "@/stores/auth-store";
import { useTenantStore } from "@/stores/tenant-store";
import {
  DEFAULT_DISPLAY_CURRENCY,
  ISO_4217_CURRENCY_CODE_SET,
} from "@/lib/currency-codes";

/** Fetches tenant profile and syncs display name, brand, and currency into the tenant store. */
export function TenantCurrencySync() {
  const tenantId = useTenantStore((s) => s.tenantId);
  const setTenant = useTenantStore((s) => s.setTenant);
  const accessToken = useAuthStore((s) => s.accessToken);

  const { data } = useTenantProfile(tenantId, Boolean(accessToken));

  useEffect(() => {
    if (!data) return;
    const raw = data.currency;
    const currency =
      raw && ISO_4217_CURRENCY_CODE_SET.has(raw)
        ? raw
        : DEFAULT_DISPLAY_CURRENCY;
    setTenant(data._id, data.name, currency, data.brand ?? null);
    if (typeof document !== "undefined") {
      document.title = `${data.name} · Admin`;
    }
  }, [data, setTenant]);

  return null;
}
