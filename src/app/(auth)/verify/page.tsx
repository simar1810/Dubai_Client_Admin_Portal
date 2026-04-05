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
import apiClient, { getApiErrorMessage } from "@/lib/api-client";
import { useAuthStore } from "@/stores/auth-store";
import { useTenantStore } from "@/stores/tenant-store";
import { verifyOtpSchema, type VerifyOtpInput } from "@/lib/validations/auth";
import type { ApiResponse, OtpVerifyResponse } from "@/types/api";
import { DEFAULT_COUNTRY_DIAL_CODE } from "@/lib/country-codes";

function VerifyForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const login = useAuthStore((s) => s.login);
  const setTenant = useTenantStore((s) => s.setTenant);
  const [loading, setLoading] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  const phone = searchParams.get("phone") || "";
  const countryCode =
    searchParams.get("countryCode") || DEFAULT_COUNTRY_DIAL_CODE;

  const displayTarget = `${countryCode} ${phone}`;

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
    if (resendCooldown > 0 || !phone) return;
    try {
      await apiClient.post("/api/v1/auth/admin/otp", { phone, countryCode });
      setResendCooldown(60);
      toast.success("OTP resent successfully");
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  }, [phone, countryCode, resendCooldown]);

  async function onSubmit(data: VerifyOtpInput) {
    if (!phone) {
      toast.error("Missing phone number. Start again from login.");
      router.push("/login");
      return;
    }

    setLoading(true);
    try {
      const response = await apiClient.put<ApiResponse<OtpVerifyResponse>>(
        "/api/v1/auth/admin/otp",
        { phone, countryCode, otp: data.otp }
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

      const tid = result.tenantId ?? result.user.tenantId;
      if (!tid) {
        toast.error("Missing tenant. Contact your administrator.");
        return;
      }

      if (result.user.type !== "staff" && result.user.type !== "admin") {
        toast.error("Unauthorized: Admin access required");
        return;
      }

      setTenant(tid, "");
      login(result.accessToken, result.refreshToken, result.user);
      toast.success("Welcome back!");
      router.push("/");
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err));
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
