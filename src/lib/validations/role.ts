import { z } from "zod";

export const roleSchema = z.object({
  name: z.string().min(1, "Role name is required"),
  permissions: z.array(z.string()).min(1, "At least one permission required"),
});

export type RoleInput = z.infer<typeof roleSchema>;
