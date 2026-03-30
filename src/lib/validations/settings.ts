import { z } from "zod";

export const tenantSettingsSchema = z.object({
  name: z.string().min(1).optional(),
  brand: z.string().optional(),
  status: z.string().optional(),
  whatsappConfig: z.record(z.string(), z.unknown()).optional(),
  emailConfig: z.record(z.string(), z.unknown()).optional(),
  stripeConfig: z.record(z.string(), z.unknown()).optional(),
});

export const formulaSchema = z.object({
  name: z.string().min(1, "Name is required"),
  type: z.enum(["BMR", "TDEE", "macros"]),
  config: z.record(z.string(), z.unknown()).default({}),
  active: z.boolean().default(true),
});

export type TenantSettingsInput = z.infer<typeof tenantSettingsSchema>;
export type FormulaInput = z.infer<typeof formulaSchema>;
