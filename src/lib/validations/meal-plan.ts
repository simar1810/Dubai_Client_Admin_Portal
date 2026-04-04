import { z } from "zod";
import { DURATION_OPTIONS } from "@/lib/constants";
import type { PlanPricing } from "@/types/models";

/** Drop undefined entries so tier maps match `PlanPricing` (`Record<string, number>`). */
function compactPricingTier(
  rec: Record<string, number | undefined> | undefined
): Record<string, number> | undefined {
  if (!rec) return undefined;
  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(rec)) {
    if (v !== undefined && Number.isFinite(v)) out[k] = v;
  }
  return Object.keys(out).length ? out : undefined;
}

/**
 * Coerce legacy/API shapes where a tier is stored as an array (e.g. [7d, 15d, 30d] prices)
 * or empty [], which would otherwise break `z.record()` ("expected record, received array").
 */
export function normalizePricingSlotValue(
  val: unknown
): Record<string, number | undefined> | undefined {
  if (val == null) return undefined;
  if (Array.isArray(val)) {
    const out: Record<string, number | undefined> = {};
    DURATION_OPTIONS.forEach((k, i) => {
      const raw = val[i];
      if (raw === undefined || raw === null || raw === "") return;
      const n = typeof raw === "number" ? raw : Number(raw);
      out[k] = Number.isFinite(n) ? n : undefined;
    });
    return Object.keys(out).length ? out : undefined;
  }
  if (typeof val === "object" && !Array.isArray(val)) {
    return val as Record<string, number | undefined>;
  }
  return undefined;
}

/** Normalize full plan pricing for form defaultValues (never pass arrays into RHF for tier slots). */
export function normalizePlanPricingForForm(
  pricing: PlanPricing | undefined
): {
  breakfast: Record<string, number | undefined>;
  lunch: Record<string, number | undefined>;
  dinner: Record<string, number | undefined>;
} {
  if (!pricing || typeof pricing !== "object" || Array.isArray(pricing)) {
    return { breakfast: {}, lunch: {}, dinner: {} };
  }
  return {
    breakfast: normalizePricingSlotValue(pricing.breakfast) ?? {},
    lunch: normalizePricingSlotValue(pricing.lunch) ?? {},
    dinner: normalizePricingSlotValue(pricing.dinner) ?? {},
  };
}

function coerceMealPortion(val: unknown): number {
  if (val === "" || val === undefined || val === null) return 1;
  const n = typeof val === "number" ? val : Number(val);
  if (!Number.isFinite(n)) return 1;
  return Math.max(1, n);
}

const mealInPlanSchema = z.object({
  slot: z.string().min(1),
  recipeId: z.string().min(1, "Select a recipe for each meal"),
  portion: z.preprocess(coerceMealPortion, z.number().min(1)),
  calories: z.number().optional(),
  protein: z.number().optional(),
  carbs: z.number().optional(),
  fat: z.number().optional(),
});

const dayInPlanSchema = z.object({
  dayOfWeek: z.number().optional(),
  label: z.string().optional(),
  meals: z.array(mealInPlanSchema).min(1, "At least one meal per day"),
});

/** Accepts tier maps or legacy numeric arrays indexed by 7 / 15 / 30-day order. */
const pricingSlotSchema = z
  .union([
    z.array(z.number()),
    z.record(z.string(), z.number().optional()),
  ])
  .optional()
  .transform((val) => {
    if (val == null) return undefined;
    let rec: Record<string, number | undefined>;
    if (Array.isArray(val)) {
      rec = {};
      DURATION_OPTIONS.forEach((k, i) => {
        const raw = val[i];
        if (raw === undefined || raw === null) return;
        const n = typeof raw === "number" ? raw : Number(raw);
        rec[k] = Number.isFinite(n) ? n : undefined;
      });
    } else {
      rec = val;
    }
    return compactPricingTier(rec);
  });

export const mealPlanSchema = z.object({
  title: z.string().min(1, "Title is required"),
  goalType: z.string().optional(),
  dietType: z.string().optional(),
  structure: z.object({
    days: z.array(dayInPlanSchema).min(1, "At least one day required"),
  }),
  pricing: z
    .object({
      breakfast: pricingSlotSchema,
      lunch: pricingSlotSchema,
      dinner: pricingSlotSchema,
    })
    .optional(),
});

export const assignPlanSchema = z.object({
  templateId: z.string().optional(),
  planSnapshot: z.record(z.string(), z.unknown()).optional(),
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().min(1, "End date is required"),
});

export const bulkPricingSchema = z.object({
  pricing: z.object({
    breakfast: pricingSlotSchema,
    lunch: pricingSlotSchema,
    dinner: pricingSlotSchema,
  }),
});

/** Parsed plan after Zod transforms (API / submit handler). */
export type MealPlanInput = z.infer<typeof mealPlanSchema>;
/** React Hook Form values before parsing (matches schema input). */
export type MealPlanFormValues = z.input<typeof mealPlanSchema>;
export type AssignPlanInput = z.infer<typeof assignPlanSchema>;
export type BulkPricingInput = z.infer<typeof bulkPricingSchema>;

export function validatePlanCoverImage(args: {
  mode: "create" | "edit";
  existingCoverUrl: string | undefined;
  imageFile: File | null;
}): { ok: true } | { ok: false; message: string } {
  if (args.mode === "create") {
    if (!args.imageFile) {
      return { ok: false, message: "Plan cover image is required" };
    }
    return { ok: true };
  }
  const hasExisting =
    typeof args.existingCoverUrl === "string" &&
    args.existingCoverUrl.trim() !== "";
  if (!hasExisting && !args.imageFile) {
    return {
      ok: false,
      message:
        "Add a plan cover image to save (plans without a cover must upload one)",
    };
  }
  return { ok: true };
}
