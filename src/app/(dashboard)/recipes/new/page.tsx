"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { RecipeForm } from "@/components/recipes/recipe-form";
import { useAddRecipe } from "@/hooks/queries/use-recipes";
import { getApiErrorMessage } from "@/lib/api-client";
import type { RecipeInput } from "@/lib/validations/recipe";

export default function NewRecipePage() {
  const router = useRouter();
  const addRecipe = useAddRecipe();

  async function handleSubmit(data: RecipeInput, imageFile: File | null) {
    try {
      if (!imageFile) {
        toast.error("Recipe image is required");
        return;
      }
      await addRecipe.mutateAsync({ recipe: data, image: imageFile });
      toast.success("Recipe created successfully");
      router.push("/recipes");
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err));
    }
  }

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" onClick={() => router.push("/recipes")}>
        <ArrowLeft className="mr-1 h-4 w-4" />
        Back to Recipes
      </Button>
      <PageHeader title="Add Recipe" description="Create a new recipe" />
      <RecipeForm
        mode="create"
        onSubmit={handleSubmit}
        isLoading={addRecipe.isPending}
        submitLabel="Create Recipe"
      />
    </div>
  );
}
