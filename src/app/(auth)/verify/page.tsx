"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Loader2, UtensilsCrossed } from "lucide-react";
import apiClient from "@/lib/api-client";
import { useAuthStore } from "@/stores/auth-store";
import { useTenantStore } from "@/stores/tenant-store";
import { verifyOtpSchema, type VerifyOtpInput } from "@/lib/validations/auth";
import type { ApiResponse, OtpVerifyResponse } from "@/types/api";

function VerifyForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const login = useAuthStore((s) => s.login);
  const { tenantId } = useTenantStore();
  const [loading, setLoading] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  const method = searchParams.get("method") || "phone";
  const phone = searchParams.get("phone") || "";
  const countryCode = searchParams.get("countryCode") || "+91";
  const email = searchParams.get("email") || "";

  const displayTarget =
    method === "phone" ? `${countryCode} ${phone}` : email;

  const form = useForm<VerifyOtpInput>({
    resolver: zodResolver(verifyOtpSchema),
    defaultValues: { otp: "" },
  });

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setTimeout(() => setResendCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  const handleResend = useCallback(async () => {
    if (resendCooldown > 0) return;
    try {
      if (method === "phone") {
        await apiClient.post(
          "/api/v1/auth/otp",
          { phone, countryCode, tenantId },
          { headers: { "X-Tenant-Id": tenantId } }
        );
      } else {
        await apiClient.post(
          "/api/v1/auth/email",
          { email, tenantId },
          { headers: { "X-Tenant-Id": tenantId } }
        );
      }
      setResendCooldown(60);
      toast.success("OTP resent successfully");
    } catch {
      toast.error("Failed to resend OTP");
    }
  }, [method, phone, countryCode, email, tenantId, resendCooldown]);

  async function onSubmit(data: VerifyOtpInput) {
    setLoading(true);
    try {
      const endpoint =
        method === "phone" ? "/api/v1/auth/otp" : "/api/v1/auth/email";
      const body =
        method === "phone"
          ? { phone, countryCode, otp: data.otp, tenantId }
          : { email, otp: data.otp, tenantId };

      const response = await apiClient.put<ApiResponse<OtpVerifyResponse>>(
        endpoint,
        body,
        { headers: { "X-Tenant-Id": tenantId } }
      );

      const result = response.data.data;

      if (result.isNewUser) {
        toast.error("Account not found. Contact your administrator.");
        return;
      }

      if (!result.user || !result.accessToken || !result.refreshToken) {
        toast.error("Invalid response from server");
        return;
      }

      if (result.user.type !== "staff") {
        toast.error("Unauthorized: Admin access required");
        return;
      }

      login(result.accessToken, result.refreshToken, result.user);
      toast.success("Welcome back!");
      router.push("/");
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Verification failed";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardHeader className="text-center">
        <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <UtensilsCrossed className="h-6 w-6" />
        </div>
        <CardTitle className="text-2xl">Verify OTP</CardTitle>
        <CardDescription>
          Enter the OTP sent to {displayTarget}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="otp">One-Time Password</Label>
            <Input
              id="otp"
              placeholder="Enter OTP"
              maxLength={6}
              className="text-center text-lg tracking-widest"
              {...form.register("otp")}
            />
            {form.formState.errors.otp && (
              <p className="text-sm text-destructive">
                {form.formState.errors.otp.message}
              </p>
            )}
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Verify
          </Button>
        </form>

        <div className="flex items-center justify-between text-sm">
          <Button variant="ghost" size="sm" onClick={() => router.push("/login")}>
            <ArrowLeft className="mr-1 h-4 w-4" />
            Back to login
          </Button>
          <Button
            variant="ghost"
            size="sm"
            disabled={resendCooldown > 0}
            onClick={handleResend}
          >
            {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Resend OTP"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export default function VerifyPage() {
  return (
    <Suspense
      fallback={
        <Card>
          <CardContent className="flex items-center justify-center p-8">
            <Loader2 className="h-6 w-6 animate-spin" />
          </CardContent>
        </Card>
      }
    >
      <VerifyForm />
    </Suspense>
  );
}
