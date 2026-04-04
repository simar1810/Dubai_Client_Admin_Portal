"use client";

import { useCallback, useMemo } from "react";
import { DEFAULT_DISPLAY_CURRENCY } from "@/lib/currency-codes";
import { formatCurrency } from "@/lib/utils";
import { useTenantStore } from "@/stores/tenant-store";

export function useFormatCurrency() {
  const currency = useTenantStore((s) => s.currency);
  const currencyCode = currency ?? DEFAULT_DISPLAY_CURRENCY;

  const formatMoney = useCallback(
    (amount: number) => formatCurrency(amount, currencyCode),
    [currencyCode]
  );

  return useMemo(
    () => ({ formatMoney, currencyCode }),
    [formatMoney, currencyCode]
  );
}
