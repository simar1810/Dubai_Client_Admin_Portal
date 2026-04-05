"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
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
import { CountryDialCombobox } from "@/components/ui/country-dial-combobox";
import { Loader2, UtensilsCrossed } from "lucide-react";
import apiClient, { getApiErrorMessage } from "@/lib/api-client";
import { DEFAULT_COUNTRY_DIAL_CODE } from "@/lib/country-codes";
import { sendOtpSchema, type SendOtpInput } from "@/lib/validations/auth";

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const phoneForm = useForm<SendOtpInput>({
    resolver: zodResolver(sendOtpSchema),
    defaultValues: {
      countryCode: DEFAULT_COUNTRY_DIAL_CODE,
      phone: "",
    },
  });

  async function onPhoneSubmit(data: SendOtpInput) {
    setLoading(true);
    try {
      await apiClient.post("/api/v1/auth/admin/otp", {
        phone: data.phone,
        countryCode: data.countryCode,
      });
      const params = new URLSearchParams({
        phone: data.phone,
        countryCode: data.countryCode,
      });
      router.push(`/verify?${params.toString()}`);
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
        <CardTitle className="text-2xl">NutriChef Admin</CardTitle>
        <CardDescription>Sign in to manage your tenant</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <form
          onSubmit={phoneForm.handleSubmit(onPhoneSubmit)}
          className="space-y-4"
        >
          <div className="space-y-2">
            <Label htmlFor="login-country-dial">Country Code</Label>
            <CountryDialCombobox
              id="login-country-dial"
              value={phoneForm.watch("countryCode")}
              onValueChange={(v) => phoneForm.setValue("countryCode", v)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Phone Number</Label>
            <Input
              id="phone"
              placeholder="9876543210"
              {...phoneForm.register("phone")}
            />
            {phoneForm.formState.errors.phone && (
              <p className="text-sm text-destructive">
                {phoneForm.formState.errors.phone.message}
              </p>
            )}
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Send OTP
          </Button>
        </form>

        <p className="text-center text-xs text-muted-foreground">
          Powered by WellnessZ
        </p>
      </CardContent>
    </Card>
  );
}
