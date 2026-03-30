import { z } from "zod";

const mealInPlanSchema = z.object({
  slot: z.string().min(1),
  recipeId: z.string().min(1),
  portion: z.number().optional(),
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

export const mealPlanSchema = z.object({
  title: z.string().min(1, "Title is required"),
  goalType: z.string().optional(),
  dietType: z.string().optional(),
  structure: z.object({
    days: z.array(dayInPlanSchema).min(1, "At least one day required"),
  }),
  pricing: z
    .object({
      breakfast: z.record(z.string(), z.number()).optional(),
      lunch: z.record(z.string(), z.number()).optional(),
      dinner: z.record(z.string(), z.number()).optional(),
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
    breakfast: z.record(z.string(), z.number()).optional(),
    lunch: z.record(z.string(), z.number()).optional(),
    dinner: z.record(z.string(), z.number()).optional(),
  }),
});

export type MealPlanInput = z.infer<typeof mealPlanSchema>;
export type AssignPlanInput = z.infer<typeof assignPlanSchema>;
export type BulkPricingInput = z.infer<typeof bulkPricingSchema>;
