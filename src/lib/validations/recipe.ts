import { z } from "zod";

/** Number inputs submit strings; `RecipeForm` uses `setValueAs` so values reach Zod as `number | undefined`. */
export const recipeSchema = z.object({
  title: z.string().min(1, "Title is required"),
  category: z.string().optional(),
  prepTime: z.number().optional(),
  cost: z.number().optional(),
  ingredients: z.array(z.string()),
  steps: z.array(z.string()),
  nutrition: z.object({
    calories: z.number().optional(),
    protein: z.number().optional(),
    carbs: z.number().optional(),
    fat: z.number().optional(),
    fiber: z.number().optional(),
  }),
  tags: z.array(z.string()),
  allergenFlags: z.array(z.string()),
  status: z.enum(["draft", "published"]),
  media: z.array(z.string()),
});

export type RecipeInput = z.infer<typeof recipeSchema>;

export function validateRecipeImage(args: {
  mode: "create" | "edit";
  existingMediaUrls: string[] | undefined;
  imageFile: File | null;
}): { ok: true } | { ok: false; message: string } {
  if (args.mode === "create") {
    if (!args.imageFile) {
      return { ok: false, message: "Recipe image is required" };
    }
    return { ok: true };
  }
  const hasExisting =
    Array.isArray(args.existingMediaUrls) &&
    args.existingMediaUrls.some((u) => typeof u === "string" && u.trim() !== "");
  if (!hasExisting && !args.imageFile) {
    return {
      ok: false,
      message: "Add a recipe image to save (existing recipes without an image must upload one)",
    };
  }
  return { ok: true };
}
