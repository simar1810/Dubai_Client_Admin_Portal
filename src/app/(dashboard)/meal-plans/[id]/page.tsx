"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { PlanBuilder } from "@/components/meal-plans/plan-builder";
import { useMealPlan, useUpdatePlan } from "@/hooks/queries/use-meal-plans";
import type { MealPlanInput } from "@/lib/validations/meal-plan";

export default function EditMealPlanPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { data: plan, isLoading } = useMealPlan(id);
  const updatePlan = useUpdatePlan();

  async function handleSubmit(data: MealPlanInput) {
    try {
      await updatePlan.mutateAsync({ planId: id, ...data });
      toast.success("Meal plan updated successfully");
      router.push("/meal-plans");
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : "Failed to update meal plan"
      );
    }
  }

  if (isLoading || !plan) {
    return (
      <div className="flex items-center justify-center h-64 text-muted-foreground">
        Loading meal plan...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => router.push("/meal-plans")}
      >
        <ArrowLeft className="mr-1 h-4 w-4" />
        Back to Meal Plans
      </Button>
      <PageHeader title="Edit Meal Plan" description={plan.title} />
      <PlanBuilder
        defaultValues={plan}
        onSubmit={handleSubmit}
        isLoading={updatePlan.isPending}
        submitLabel="Update Plan"
      />
    </div>
  );
}
