"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { useForm, useFieldArray, type FieldErrors } from "react-hook-form";
import { toast } from "sonner";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { ImageIcon, Loader2, Plus, X } from "lucide-react";
import {
  recipeSchema,
  validateRecipeImage,
  type RecipeInput,
} from "@/lib/validations/recipe";
import { COMMON_ALLERGENS } from "@/lib/constants";
import { useFormatCurrency } from "@/hooks/use-format-currency";
import { formatDisplayLabel } from "@/lib/utils";
import type { Recipe } from "@/types/models";

/** Map HTML number input strings to finite numbers or undefined for Zod `z.number().optional()`. */
const optionalNumberField = {
  setValueAs: (v: unknown) => {
    if (v === "" || v === null || v === undefined) return undefined;
    const n = typeof v === "number" ? v : Number(v);
    return Number.isFinite(n) ? n : undefined;
  },
};

function firstFieldError(errors: FieldErrors<RecipeInput>): string | undefined {
  for (const err of Object.values(errors)) {
    if (!err) continue;
    if (
      typeof err === "object" &&
      err !== null &&
      "message" in err &&
      typeof (err as { message?: string }).message === "string"
    ) {
      const msg = (err as { message: string }).message;
      if (msg) return msg;
    }
    if (typeof err === "object" && err !== null) {
      const nested = firstFieldError(err as FieldErrors<RecipeInput>);
      if (nested) return nested;
    }
  }
  return undefined;
}

interface RecipeFormProps {
  mode: "create" | "edit";
  defaultValues?: Partial<Recipe>;
  onSubmit: (data: RecipeInput, imageFile: File | null) => Promise<void>;
  isLoading: boolean;
  submitLabel?: string;
}

export function RecipeForm({
  mode,
  defaultValues,
  onSubmit,
  isLoading,
  submitLabel = "Save Recipe",
}: RecipeFormProps) {
  const { currencyCode } = useFormatCurrency();
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const previewRevokeRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewRevokeRef.current) {
        URL.revokeObjectURL(previewRevokeRef.current);
      }
    };
  }, []);

  function onImagePicked(e: ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (previewRevokeRef.current) {
      URL.revokeObjectURL(previewRevokeRef.current);
      previewRevokeRef.current = null;
    }
    if (!f) {
      setImageFile(null);
      setPreviewUrl(null);
      return;
    }
    setImageFile(f);
    const url = URL.createObjectURL(f);
    previewRevokeRef.current = url;
    setPreviewUrl(url);
  }
  const form = useForm<RecipeInput>({
    resolver: zodResolver(recipeSchema),
    defaultValues: {
      title: defaultValues?.title ?? "",
      category: defaultValues?.category ?? "",
      prepTime: defaultValues?.prepTime,
      cost: defaultValues?.cost,
      ingredients: defaultValues?.ingredients ?? [""],
      steps: defaultValues?.steps ?? [""],
      nutrition: defaultValues?.nutrition ?? {},
      tags: defaultValues?.tags ?? [],
      allergenFlags: defaultValues?.allergenFlags ?? [],
      status: defaultValues?.status ?? "draft",
      media: defaultValues?.media ?? [],
    },
  });

  const ingredients = useFieldArray({
    control: form.control,
    name: "ingredients" as never,
  });

  const steps = useFieldArray({
    control: form.control,
    name: "steps" as never,
  });

  const watchAllergens = form.watch("allergenFlags");
  const [tagInput, setTagInput] = useState("");

  function toggleAllergen(allergen: string) {
    const current = form.getValues("allergenFlags");
    if (current.includes(allergen)) {
      form.setValue(
        "allergenFlags",
        current.filter((a) => a !== allergen)
      );
    } else {
      form.setValue("allergenFlags", [...current, allergen]);
    }
  }

  function addTag() {
    if (!tagInput.trim()) return;
    const current = form.getValues("tags");
    if (!current.includes(tagInput.trim())) {
      form.setValue("tags", [...current, tagInput.trim()]);
    }
    setTagInput("");
  }

  function removeTag(tag: string) {
    form.setValue(
      "tags",
      form.getValues("tags").filter((t) => t !== tag)
    );
  }

  const existingImageUrl = defaultValues?.media?.[0]?.trim()
    ? defaultValues.media[0]
    : null;
  const displayImageSrc = previewUrl ?? existingImageUrl;

  async function submitRecipe(data: RecipeInput) {
    const check = validateRecipeImage({
      mode,
      existingMediaUrls: defaultValues?.media,
      imageFile,
    });
    if (!check.ok) {
      toast.error(check.message);
      return;
    }
    await onSubmit(data, imageFile);
  }

  return (
    <form
      onSubmit={form.handleSubmit(submitRecipe, (errors) => {
        const detail = firstFieldError(errors);
        toast.error(
          detail
            ? detail
            : "Please fix the highlighted fields before submitting."
        );
      })}
      className="space-y-6"
    >
      <Card>
        <CardHeader>
          <CardTitle>Recipe image</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="recipe-image">
              {mode === "create" ? "Image *" : "Image"}
            </Label>
            <p className="text-xs text-muted-foreground">
              {mode === "create"
                ? "Upload a photo for this recipe (required)."
                : "Upload a new file to replace the current image, or keep the existing one."}
            </p>
            <Input
              id="recipe-image"
              type="file"
              accept="image/*"
              className="cursor-pointer"
              onChange={onImagePicked}
            />
          </div>
          <div
            className="relative flex aspect-video w-full max-w-md items-center justify-center overflow-hidden rounded-lg border bg-muted"
          >
            {displayImageSrc ? (
              <Image
                src={displayImageSrc}
                alt=""
                fill
                className="object-cover"
                unoptimized
                sizes="(max-width: 768px) 100vw, 448px"
              />
            ) : (
              <div className="flex flex-col items-center gap-2 p-8 text-muted-foreground">
                <ImageIcon className="h-10 w-10 opacity-50" />
                <span className="text-sm">No image yet</span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Basic Info</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Title *</Label>
              <Input {...form.register("title")} placeholder="Recipe title" />
              {form.formState.errors.title && (
                <p className="text-sm text-destructive">
                  {form.formState.errors.title.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label>Category</Label>
              <Select
                value={form.watch("category") || ""}
                onValueChange={(v) => { if (v !== null) form.setValue("category", v); }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select category">
                    {(v: string | null) =>
                      v ? formatDisplayLabel(v, "") : "Select category"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {["breakfast", "lunch", "dinner", "snack", "dessert", "beverage"].map(
                    (cat) => (
                      <SelectItem key={cat} value={cat}>
                        {formatDisplayLabel(cat, "")}
                      </SelectItem>
                    )
                  )}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Prep Time (minutes)</Label>
              <Input
                type="number"
                {...form.register("prepTime", optionalNumberField)}
              />
            </div>
            <div className="space-y-2">
              <Label>Cost</Label>
              <p className="text-xs text-muted-foreground">
                Enter amount in {currencyCode}
              </p>
              <Input
                type="number"
                {...form.register("cost", optionalNumberField)}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Status</Label>
            <Select
              value={form.watch("status")}
              onValueChange={(v) => { if (v !== null) form.setValue("status", v as "draft" | "published"); }}
            >
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="published">Published</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Nutrition</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {(["calories", "protein", "carbs", "fat", "fiber"] as const).map(
              (field) => (
                <div key={field} className="space-y-2">
                  <Label>{field.charAt(0).toUpperCase() + field.slice(1)}</Label>
                  <Input
                    type="number"
                    {...form.register(
                      `nutrition.${field}`,
                      optionalNumberField
                    )}
                    placeholder="0"
                  />
                </div>
              )
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Ingredients</CardTitle>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => ingredients.append("" as never)}
          >
            <Plus className="mr-1 h-4 w-4" />
            Add
          </Button>
        </CardHeader>
        <CardContent className="space-y-2">
          {ingredients.fields.map((field, index) => (
            <div key={field.id} className="flex gap-2">
              <Input
                {...form.register(`ingredients.${index}`)}
                placeholder={`Ingredient ${index + 1}`}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => ingredients.remove(index)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Steps</CardTitle>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => steps.append("" as never)}
          >
            <Plus className="mr-1 h-4 w-4" />
            Add
          </Button>
        </CardHeader>
        <CardContent className="space-y-2">
          {steps.fields.map((field, index) => (
            <div key={field.id} className="flex gap-2">
              <span className="mt-2 text-sm text-muted-foreground w-6">
                {index + 1}.
              </span>
              <Textarea
                {...form.register(`steps.${index}`)}
                placeholder={`Step ${index + 1}`}
                rows={2}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => steps.remove(index)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Tags & Allergens</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Tags</Label>
            <div className="flex gap-2">
              <Input
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                placeholder="Add a tag"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addTag();
                  }
                }}
              />
              <Button type="button" variant="outline" onClick={addTag}>
                Add
              </Button>
            </div>
            <div className="flex flex-wrap gap-1 mt-2">
              {form.watch("tags").map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-0.5 text-xs"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() => removeTag(tag)}
                    className="hover:text-destructive"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <Label>Allergen Flags</Label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {COMMON_ALLERGENS.map((allergen) => (
                <label
                  key={allergen}
                  className="flex items-center gap-2 text-sm"
                >
                  <Checkbox
                    checked={watchAllergens.includes(allergen)}
                    onCheckedChange={() => toggleAllergen(allergen)}
                  />
                  {allergen.charAt(0).toUpperCase() + allergen.slice(1)}
                </label>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-2">
        <Button type="submit" disabled={isLoading}>
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
