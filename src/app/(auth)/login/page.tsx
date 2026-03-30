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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, UtensilsCrossed } from "lucide-react";
import apiClient from "@/lib/api-client";
import { useTenantStore } from "@/stores/tenant-store";
import {
  sendOtpSchema,
  sendEmailSchema,
  type SendOtpInput,
  type SendEmailInput,
} from "@/lib/validations/auth";
import { COUNTRY_CODES } from "@/lib/constants";

export default function LoginPage() {
  const router = useRouter();
  const { tenantId, setTenant } = useTenantStore();
  const [method, setMethod] = useState<"phone" | "email">("phone");
  const [loading, setLoading] = useState(false);

  const phoneForm = useForm<SendOtpInput>({
    resolver: zodResolver(sendOtpSchema),
    defaultValues: {
      countryCode: "+91",
      phone: "",
    },
  });

  const emailForm = useForm<SendEmailInput>({
    resolver: zodResolver(sendEmailSchema),
    defaultValues: { email: "" },
  });

  const [tenantInput, setTenantInput] = useState(
    process.env.NEXT_PUBLIC_DEFAULT_TENANT_ID || ""
  );

  async function onPhoneSubmit(data: SendOtpInput) {
    const tid = tenantInput || tenantId;
    if (!tid) {
      toast.error("Please enter a Tenant ID");
      return;
    }

    setLoading(true);
    try {
      await apiClient.post(
        "/api/v1/auth/otp",
        {
          phone: data.phone,
          countryCode: data.countryCode,
          tenantId: tid,
        },
        { headers: { "X-Tenant-Id": tid } }
      );
      setTenant(tid, "");
      const params = new URLSearchParams({
        method: "phone",
        phone: data.phone,
        countryCode: data.countryCode,
      });
      router.push(`/verify?${params.toString()}`);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to send OTP";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }

  async function onEmailSubmit(data: SendEmailInput) {
    const tid = tenantInput || tenantId;
    if (!tid) {
      toast.error("Please enter a Tenant ID");
      return;
    }

    setLoading(true);
    try {
      await apiClient.post(
        "/api/v1/auth/email",
        {
          email: data.email,
          tenantId: tid,
        },
        { headers: { "X-Tenant-Id": tid } }
      );
      setTenant(tid, "");
      const params = new URLSearchParams({
        method: "email",
        email: data.email,
      });
      router.push(`/verify?${params.toString()}`);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to send OTP";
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
        <CardTitle className="text-2xl">NutriChef Admin</CardTitle>
        <CardDescription>Sign in to manage your tenant</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="tenantId">Tenant ID</Label>
          <Input
            id="tenantId"
            placeholder="Enter your tenant ID"
            value={tenantInput}
            onChange={(e) => setTenantInput(e.target.value)}
          />
        </div>

        <Tabs
          value={method}
          onValueChange={(v) => setMethod(v as "phone" | "email")}
        >
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="phone">Phone</TabsTrigger>
            <TabsTrigger value="email">Email</TabsTrigger>
          </TabsList>

          <TabsContent value="phone">
            <form
              onSubmit={phoneForm.handleSubmit(onPhoneSubmit)}
              className="space-y-4"
            >
              <div className="space-y-2">
                <Label>Country Code</Label>
                <Select
                  value={phoneForm.watch("countryCode")}
                  onValueChange={(v) => { if (v !== null) phoneForm.setValue("countryCode", v); }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {COUNTRY_CODES.map((cc) => (
                      <SelectItem key={cc.code} value={cc.code}>
                        {cc.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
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
          </TabsContent>

          <TabsContent value="email">
            <form
              onSubmit={emailForm.handleSubmit(onEmailSubmit)}
              className="space-y-4"
            >
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="admin@example.com"
                  {...emailForm.register("email")}
                />
                {emailForm.formState.errors.email && (
                  <p className="text-sm text-destructive">
                    {emailForm.formState.errors.email.message}
                  </p>
                )}
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Send OTP
              </Button>
            </form>
          </TabsContent>
        </Tabs>

        <p className="text-center text-xs text-muted-foreground">
          Powered by NutriChef
        </p>
      </CardContent>
    </Card>
  );
}
