import { z } from "zod";

export const sendOtpSchema = z.object({
  phone: z.string().min(1, "Phone number is required"),
  countryCode: z.string().min(1, "Country code is required"),
});

export const sendEmailSchema = z.object({
  email: z.string().email("Valid email is required"),
});

export const verifyOtpSchema = z.object({
  otp: z.string().min(4, "OTP must be at least 4 characters"),
});

export type SendOtpInput = z.infer<typeof sendOtpSchema>;
export type SendEmailInput = z.infer<typeof sendEmailSchema>;
export type VerifyOtpInput = z.infer<typeof verifyOtpSchema>;
