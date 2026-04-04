"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { RecipeForm } from "@/components/recipes/recipe-form";
import { useRecipe, useUpdateRecipe } from "@/hooks/queries/use-recipes";
import { getApiErrorMessage } from "@/lib/api-client";
import type { RecipeInput } from "@/lib/validations/recipe";

export default function EditRecipePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { data: recipe, isLoading } = useRecipe(id);
  const updateRecipe = useUpdateRecipe();

  async function handleSubmit(data: RecipeInput, imageFile: File | null) {
    try {
      await updateRecipe.mutateAsync({
        menuId: id,
        ...data,
        ...(imageFile ? { imageFile } : {}),
      });
      toast.success("Recipe updated successfully");
      router.push("/recipes");
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err));
    }
  }

  if (isLoading || !recipe) {
    return (
      <div className="flex items-center justify-center h-64 text-muted-foreground">
        Loading recipe...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" onClick={() => router.push("/recipes")}>
        <ArrowLeft className="mr-1 h-4 w-4" />
        Back to Recipes
      </Button>
      <PageHeader title="Edit Recipe" description={recipe.title} />
      <RecipeForm
        mode="edit"
        defaultValues={recipe}
        onSubmit={handleSubmit}
        isLoading={updateRecipe.isPending}
        submitLabel="Update Recipe"
      />
    </div>
  );
}
