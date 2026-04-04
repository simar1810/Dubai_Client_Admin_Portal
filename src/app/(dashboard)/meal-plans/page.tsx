"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, CalendarDays } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/shared/page-header";
import { DataTable, type Column } from "@/components/shared/data-table";
import { EmptyState } from "@/components/shared/empty-state";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { useMealPlans, useDeletePlan } from "@/hooks/queries/use-meal-plans";
import { formatDisplayLabel } from "@/lib/utils";
import type { MealPlanTemplate } from "@/types/models";

export default function MealPlansPage() {
  const router = useRouter();
  const { data: plans, isLoading } = useMealPlans();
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
        description="Manage meal plan templates"
        actions={
          <Button onClick={() => router.push("/meal-plans/new")}>
            <Plus className="mr-1 h-4 w-4" />
            Create Plan
          </Button>
        }
      />

      {!isLoading && (!plans || plans.length === 0) ? (
        <EmptyState
          icon={CalendarDays}
          title="No meal plans yet"
          description="Create your first meal plan template."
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
