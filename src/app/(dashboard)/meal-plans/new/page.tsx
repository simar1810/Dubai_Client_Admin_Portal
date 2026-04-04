"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { PlanBuilder } from "@/components/meal-plans/plan-builder";
import { useAddPlan } from "@/hooks/queries/use-meal-plans";
import { getApiErrorMessage } from "@/lib/api-client";
import type { MealPlanInput } from "@/lib/validations/meal-plan";

export default function NewMealPlanPage() {
  const router = useRouter();
  const addPlan = useAddPlan();

  async function handleSubmit(data: MealPlanInput, imageFile: File | null) {
    try {
      if (!imageFile) {
        toast.error("Plan cover image is required");
        return;
      }
      await addPlan.mutateAsync({ plan: data, image: imageFile });
      toast.success("Meal plan created successfully");
      router.push("/meal-plans");
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err));
    }
  }

  return (
    <div className="min-w-0 space-y-6">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => router.push("/meal-plans")}
      >
        <ArrowLeft className="mr-1 h-4 w-4" />
        Back to Meal Plans
      </Button>
      <PageHeader title="Create Meal Plan" description="Build a new meal plan template" />
      <PlanBuilder
        mode="create"
        onSubmit={handleSubmit}
        isLoading={addPlan.isPending}
        submitLabel="Create Plan"
      />
    </div>
  );
}
