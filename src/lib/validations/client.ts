import { z } from "zod";

export const addClientSchema = z.object({
  phone: z.string().min(1, "Phone is required"),
  countryCode: z.string().min(1, "Country code is required"),
  name: z.string().optional(),
  email: z.string().email().optional().or(z.literal("")),
  type: z.enum(["customer", "staff"]).optional(),
});

export const updateClientSchema = z.object({
  name: z.string().optional(),
  email: z.string().email().optional().or(z.literal("")),
  type: z.enum(["customer", "staff"]).optional(),
  status: z.enum(["active", "blocked"]).optional(),
  roles: z.array(z.string()).optional(),
});

export type AddClientInput = z.infer<typeof addClientSchema>;
export type UpdateClientInput = z.infer<typeof updateClientSchema>;
