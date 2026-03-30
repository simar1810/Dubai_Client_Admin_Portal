import { z } from "zod";

export const sendNotificationSchema = z.object({
  userId: z.string().min(1, "User is required"),
  channel: z.string().min(1, "Channel is required"),
  templateRef: z.string().min(1, "Template reference is required"),
  payload: z.record(z.string(), z.unknown()).optional(),
});

export type SendNotificationInput = z.infer<typeof sendNotificationSchema>;
