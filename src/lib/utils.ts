import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, formatDistanceToNow } from "date-fns";
import {
  DEFAULT_DISPLAY_CURRENCY,
  ISO_4217_CURRENCY_CODE_SET,
} from "@/lib/currency-codes";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date) {
  return format(new Date(date), "MMM d, yyyy");
}

export function formatDateTime(date: string | Date) {
  return format(new Date(date), "MMM d, yyyy h:mm a");
}

export function formatRelative(date: string | Date) {
  return formatDistanceToNow(new Date(date), { addSuffix: true });
}

export function formatCurrency(
  amount: number,
  currencyCode: string = DEFAULT_DISPLAY_CURRENCY
) {
  const code = ISO_4217_CURRENCY_CODE_SET.has(currencyCode)
    ? currencyCode
    : DEFAULT_DISPLAY_CURRENCY;
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: code,
    minimumFractionDigits: 0,
  }).format(amount);
}

export function getInitials(name?: string | null) {
  if (!name) return "?";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function formatPhone(countryCode: string, phone: string) {
  return `${countryCode} ${phone}`;
}

/** Whole-token overrides for compact API enums (no spaces/underscores). */
const DISPLAY_LABEL_ALIASES: Record<string, string> = {
  fatloss: "Fat loss",
  recomposition: "Body recomposition",
};

/**
 * Turns API/storage tokens (snake_case, kebab-case, lowercase) into readable admin labels.
 */
export function formatDisplayLabel(
  value: string | null | undefined,
  emptyFallback = "—"
): string {
  if (value == null || String(value).trim() === "") return emptyFallback;
  const raw = String(value).trim();
  const lower = raw.toLowerCase();
  if (DISPLAY_LABEL_ALIASES[lower]) return DISPLAY_LABEL_ALIASES[lower];

  const normalized = raw
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  return normalized
    .split(" ")
    .map((word) =>
      word.length === 0
        ? ""
        : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
    )
    .join(" ");
}
