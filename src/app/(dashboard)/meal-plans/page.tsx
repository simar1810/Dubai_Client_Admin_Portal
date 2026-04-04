"use client";

import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, CalendarDays, ImageIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/shared/page-header";
import { DataTable, type Column } from "@/components/shared/data-table";
import { EmptyState } from "@/components/shared/empty-state";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import {
  useMenuListTemplates,
  useDeletePlan,
} from "@/hooks/queries/use-meal-plans";
import { useTenantStore } from "@/stores/tenant-store";
import { formatDisplayLabel } from "@/lib/utils";
import type { MealPlanTemplate } from "@/types/models";

export default function MealPlansPage() {
  const router = useRouter();
  const tenantId = useTenantStore((s) => s.tenantId);
  const { data: plans, isLoading } = useMenuListTemplates();
  const deletePlan = useDeletePlan();
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  async function handleDelete() {
    if (!deleteTarget) return;
    try {
      await deletePlan.mutateAsync(deleteTarget);
      toast.success("Plan deleted");
      setDeleteTarget(null);
    } catch {
      toast.error("Failed to delete plan");
    }
  }

  const columns: Column<MealPlanTemplate>[] = [
    {
      header: " ",
      className: "w-14",
      cell: (row) => {
        const url = row.coverImageUrl?.trim() ? row.coverImageUrl : null;
        return (
          <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-md border bg-muted">
            {url ? (
              <Image
                src={url}
                alt=""
                fill
                className="object-cover"
                unoptimized
                sizes="40px"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <ImageIcon className="h-4 w-4 text-muted-foreground opacity-60" />
              </div>
            )}
          </div>
        );
      },
    },
    {
      header: "Title",
      cell: (row) => <span className="font-medium">{row.title}</span>,
    },
    {
      header: "Goal Type",
      cell: (row) =>
        row.goalType ? formatDisplayLabel(row.goalType, "") : "—",
    },
    {
      header: "Diet Type",
      cell: (row) =>
        row.dietType ? formatDisplayLabel(row.dietType, "") : "—",
    },
    {
      header: "Days",
      cell: (row) => row.structure?.days?.length ?? 0,
    },
    {
      header: "Has Pricing",
      cell: (row) => (
        <Badge variant={row.pricing ? "default" : "secondary"}>
          {row.pricing ? "Yes" : "No"}
        </Badge>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Meal Plans"
        description={
          tenantId
            ? "Templates from GET /api/v1/menu/list?type=templates (scoped with X-Tenant-Id)."
            : "Set a tenant ID at login so requests send X-Tenant-Id and load templates."
        }
        actions={
          <Button onClick={() => router.push("/meal-plans/new")}>
            <Plus className="mr-1 h-4 w-4" />
            Create Plan
          </Button>
        }
      />

      {!tenantId ? (
        <EmptyState
          icon={CalendarDays}
          title="Tenant ID required"
          description="Enter your tenant Object ID on the login screen. The app sends it as the X-Tenant-Id header for menu list and recipe APIs."
        />
      ) : !isLoading && (!plans || plans.length === 0) ? (
        <EmptyState
          icon={CalendarDays}
          title="No templates yet"
          description="No meal plan templates returned for this tenant. Create one or check the API."
          action={{
            label: "Create Plan",
            onClick: () => router.push("/meal-plans/new"),
          }}
        />
      ) : (
        <DataTable
          columns={columns}
          data={plans ?? []}
          isLoading={isLoading}
          onRowClick={(row) => router.push(`/meal-plans/${row._id}`)}
        />
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={() => setDeleteTarget(null)}
        title="Delete Meal Plan"
        description="This will permanently delete this meal plan template."
        confirmLabel="Delete"
        onConfirm={handleDelete}
        loading={deletePlan.isPending}
      />
    </div>
  );
}
