"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { DataTable, type Column } from "@/components/shared/data-table";
import { useTenantSettings, useUpdateSettings } from "@/hooks/queries/use-settings";
import { useFormulas, useAddFormula } from "@/hooks/queries/use-formulas";
import {
  tenantSettingsSchema,
  type TenantSettingsInput,
} from "@/lib/validations/settings";
import type { FormulaConfig } from "@/types/models";

export default function SettingsPage() {
  const { data: settings, isLoading } = useTenantSettings();
  const updateSettings = useUpdateSettings();
  const { data: formulas, isLoading: formulasLoading } = useFormulas();

  const form = useForm<TenantSettingsInput>({
    resolver: zodResolver(tenantSettingsSchema),
    defaultValues: {
      name: "",
      brand: "",
      status: "",
    },
  });

  useEffect(() => {
    if (settings) {
      form.reset({
        name: settings.name ?? "",
        brand: settings.brand ?? "",
        status: settings.status ?? "",
      });
    }
  }, [settings, form]);

  async function onSubmit(data: TenantSettingsInput) {
    try {
      await updateSettings.mutateAsync(data);
      toast.success("Settings updated");
    } catch {
      toast.error("Failed to update settings");
    }
  }

  const formulaColumns: Column<FormulaConfig>[] = [
    { header: "Name", accessorKey: "name" },
    { header: "Type", accessorKey: "type" },
    {
      header: "Active",
      cell: (row) => (
        <Badge variant={row.active ? "default" : "secondary"}>
          {row.active ? "Yes" : "No"}
        </Badge>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Settings" description="Manage your tenant configuration" />

      <Tabs defaultValue="general">
        <TabsList>
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="integrations">Integrations</TabsTrigger>
          <TabsTrigger value="formulas">Formula Configs</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Brand Settings</CardTitle>
              <CardDescription>Your tenant identity</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <p className="text-muted-foreground">Loading...</p>
              ) : (
                <form
                  onSubmit={form.handleSubmit(onSubmit)}
                  className="space-y-4 max-w-lg"
                >
                  <div className="space-y-2">
                    <Label>Tenant Name</Label>
                    <Input {...form.register("name")} />
                  </div>
                  <div className="space-y-2">
                    <Label>Brand Name</Label>
                    <Input {...form.register("brand")} />
                  </div>
                  <div className="space-y-2">
                    <Label>Status</Label>
                    <Input {...form.register("status")} />
                  </div>
                  <Button
                    type="submit"
                    disabled={updateSettings.isPending}
                  >
                    {updateSettings.isPending && (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    )}
                    Save Changes
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="integrations" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>WhatsApp Config</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                rows={4}
                placeholder="Paste JSON config..."
                defaultValue={
                  settings?.whatsappConfig
                    ? JSON.stringify(settings.whatsappConfig, null, 2)
                    : ""
                }
                className="font-mono text-sm"
              />
              <Button
                className="mt-2"
                variant="outline"
                onClick={() =>
                  toast.info("Save integration configs via the General tab")
                }
              >
                Save WhatsApp Config
              </Button>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Email Config</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                rows={4}
                placeholder="Paste JSON config..."
                defaultValue={
                  settings?.emailConfig
                    ? JSON.stringify(settings.emailConfig, null, 2)
                    : ""
                }
                className="font-mono text-sm"
              />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Stripe Config</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                rows={4}
                placeholder="Paste JSON config..."
                defaultValue={
                  settings?.stripeConfig
                    ? JSON.stringify(settings.stripeConfig, null, 2)
                    : ""
                }
                className="font-mono text-sm"
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="formulas" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Formula Configurations</CardTitle>
              <CardDescription>BMR, TDEE, and macro calculation configs</CardDescription>
            </CardHeader>
            <CardContent>
              <DataTable
                columns={formulaColumns}
                data={formulas ?? []}
                isLoading={formulasLoading}
                emptyMessage="No formula configs yet"
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
