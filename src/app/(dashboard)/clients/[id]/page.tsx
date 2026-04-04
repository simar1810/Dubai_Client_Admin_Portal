"use client";

import { use, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Shield, ShieldOff, Trash2 } from "lucide-react";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { useClients, useUpdateClient, useDeleteClient } from "@/hooks/queries/use-clients";
import {
  getInitials,
  formatDate,
  formatDisplayLabel,
  formatPhone,
} from "@/lib/utils";
import type { User, Role } from "@/types/models";

export default function ClientDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { data } = useClients(1, 100);
  const updateClient = useUpdateClient();
  const deleteClient = useDeleteClient();
  const [deleteOpen, setDeleteOpen] = useState(false);

  const client = data?.list.find((u: User) => u._id === id);

  if (!client) {
    return (
      <div className="flex items-center justify-center h-64 text-muted-foreground">
        Loading client...
      </div>
    );
  }

  async function toggleBlock() {
    if (!client) return;
    const newStatus = client.status === "active" ? "blocked" : "active";
    try {
      await updateClient.mutateAsync({
        userId: client._id,
        status: newStatus,
      });
      toast.success(`Client ${newStatus === "blocked" ? "blocked" : "unblocked"}`);
    } catch {
      toast.error("Failed to update status");
    }
  }

  async function handleDelete() {
    try {
      await deleteClient.mutateAsync(id);
      toast.success("Client deleted");
      router.push("/clients");
    } catch {
      toast.error("Failed to delete client");
    }
  }

  const profileFields = [
    { label: "Name", value: client.name || "-" },
    { label: "Email", value: client.email || "-" },
    { label: "Phone", value: formatPhone(client.countryCode, client.phone) },
    {
      label: "Gender",
      value: client.gender ? formatDisplayLabel(client.gender) : "-",
    },
    { label: "Date of Birth", value: client.dob ? formatDate(client.dob) : "-" },
    { label: "Height (cm)", value: client.heightCm?.toString() || "-" },
    { label: "Weight (kg)", value: client.weightKg?.toString() || "-" },
    { label: "Target Weight (kg)", value: client.targetWeightKg?.toString() || "-" },
    {
      label: "Goal",
      value: client.goal ? formatDisplayLabel(client.goal) : "-",
    },
    {
      label: "Activity Level",
      value: client.activityLevel ? formatDisplayLabel(client.activityLevel) : "-",
    },
    {
      label: "Diet Preference",
      value: client.dietPreference
        ? formatDisplayLabel(client.dietPreference)
        : "-",
    },
  ];

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" onClick={() => router.push("/clients")}>
        <ArrowLeft className="mr-1 h-4 w-4" />
        Back to Clients
      </Button>

      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <Avatar className="h-16 w-16">
            <AvatarFallback className="text-lg">
              {getInitials(client.name)}
            </AvatarFallback>
          </Avatar>
          <div>
            <h1 className="text-2xl font-bold">{client.name || "Unnamed"}</h1>
            <p className="text-muted-foreground">
              {formatPhone(client.countryCode, client.phone)}
              {client.email && ` | ${client.email}`}
            </p>
            <div className="flex gap-2 mt-1">
              <Badge variant={client.type === "staff" ? "default" : "secondary"}>
                {formatDisplayLabel(client.type, "")}
              </Badge>
              <Badge variant={client.status === "active" ? "default" : "destructive"}>
                {formatDisplayLabel(client.status, "")}
              </Badge>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={toggleBlock}>
            {client.status === "active" ? (
              <>
                <ShieldOff className="mr-1 h-4 w-4" />
                Block
              </>
            ) : (
              <>
                <Shield className="mr-1 h-4 w-4" />
                Unblock
              </>
            )}
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={() => setDeleteOpen(true)}
          >
            <Trash2 className="mr-1 h-4 w-4" />
            Delete
          </Button>
        </div>
      </div>

      <Tabs defaultValue="profile">
        <TabsList>
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="meal-plans">Meal Plans</TabsTrigger>
          <TabsTrigger value="subscriptions">Subscriptions</TabsTrigger>
          <TabsTrigger value="tracking">Meal Tracking</TabsTrigger>
          <TabsTrigger value="workouts">Workouts</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Personal Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {profileFields.map((field) => (
                  <div key={field.label}>
                    <p className="text-sm text-muted-foreground">{field.label}</p>
                    <p className="font-medium">{field.value}</p>
                  </div>
                ))}
              </div>
              <Separator className="my-4" />
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Allergies</p>
                <div className="flex flex-wrap gap-1">
                  {client.allergies?.length > 0
                    ? client.allergies.map((a) => (
                        <Badge key={a} variant="outline">
                          {a}
                        </Badge>
                      ))
                    : "-"}
                </div>
              </div>
              <div className="space-y-2 mt-4">
                <p className="text-sm text-muted-foreground">Conditions</p>
                <div className="flex flex-wrap gap-1">
                  {client.conditions?.length > 0
                    ? client.conditions.map((c) => (
                        <Badge key={c} variant="outline">
                          {c}
                        </Badge>
                      ))
                    : "-"}
                </div>
              </div>
              <Separator className="my-4" />
              <div>
                <p className="text-sm text-muted-foreground">Roles</p>
                <div className="flex flex-wrap gap-1 mt-1">
                  {(client.roles as Role[])?.map((r) => (
                    <Badge key={typeof r === "object" ? r._id : r}>
                      {typeof r === "object" ? r.name : r}
                    </Badge>
                  )) || "-"}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="meal-plans" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Meal Plans</CardTitle>
              <CardDescription>Active and past plan assignments</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Plan assignment data will appear here when the client has assigned plans.
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="subscriptions" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Subscriptions</CardTitle>
              <CardDescription>Billing and subscription history</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Subscription data will appear here.
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tracking" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Meal Tracking</CardTitle>
              <CardDescription>Daily meal completion and adherence</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Meal tracking data will appear here.
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="workouts" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Workouts</CardTitle>
              <CardDescription>Workout assignments and progress</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Workout data will appear here.
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete Client"
        description="This will permanently delete this client and all their data. This action cannot be undone."
        confirmLabel="Delete"
        onConfirm={handleDelete}
        loading={deleteClient.isPending}
      />
    </div>
  );
}
