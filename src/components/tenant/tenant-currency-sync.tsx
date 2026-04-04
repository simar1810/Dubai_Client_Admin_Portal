"use client";

import { useEffect } from "react";
import { useTenantProfile } from "@/hooks/queries/use-tenant-profile";
import { useAuthStore } from "@/stores/auth-store";
import { useTenantStore } from "@/stores/tenant-store";
import {
  DEFAULT_DISPLAY_CURRENCY,
  ISO_4217_CURRENCY_CODE_SET,
} from "@/lib/currency-codes";

/** Fetches tenant profile and syncs ISO currency code into the tenant store. */
export function TenantCurrencySync() {
  const tenantId = useTenantStore((s) => s.tenantId);
  const setTenantCurrency = useTenantStore((s) => s.setTenantCurrency);
  const accessToken = useAuthStore((s) => s.accessToken);

  const { data } = useTenantProfile(tenantId, Boolean(accessToken));

  useEffect(() => {
    if (!data) return;
    const raw = data.currency;
    if (raw && ISO_4217_CURRENCY_CODE_SET.has(raw)) {
      setTenantCurrency(raw);
    } else {
      setTenantCurrency(DEFAULT_DISPLAY_CURRENCY);
    }
  }, [data, setTenantCurrency]);

  return null;
}
