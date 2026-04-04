"use client";

import Image from "next/image";
import { useState, useEffect, useRef, type ChangeEvent } from "react";
import {
  useForm,
  useFieldArray,
  Controller,
  type FieldErrors,
  type UseFormGetValues,
  type UseFormSetValue,
} from "react-hook-form";
import { toast } from "sonner";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Copy, ImageIcon, Loader2, Plus, Trash2, X } from "lucide-react";
import {
  mealPlanSchema,
  normalizePlanPricingForForm,
  validatePlanCoverImage,
  type MealPlanFormValues,
  type MealPlanInput,
} from "@/lib/validations/meal-plan";
import { GOAL_TYPES, DIET_TYPES, MEAL_SLOTS, DURATION_OPTIONS } from "@/lib/constants";
import { useRecipes } from "@/hooks/queries/use-recipes";
import { useFormatCurrency } from "@/hooks/use-format-currency";
import { formatDisplayLabel } from "@/lib/utils";
import type { MealPlanTemplate, Recipe } from "@/types/models";

/** 1 = Monday … 7 = Sunday (matches backend meal-plan payloads). */
const DAY_OF_WEEK_OPTIONS: { value: number; label: string }[] = [
  { value: 1, label: "Monday" },
  { value: 2, label: "Tuesday" },
  { value: 3, label: "Wednesday" },
  { value: 4, label: "Thursday" },
  { value: 5, label: "Friday" },
  { value: 6, label: "Saturday" },
  { value: 7, label: "Sunday" },
];

const defaultMeal = () =>
  ({ slot: "breakfast", recipeId: "", portion: 1 }) as const;

function withStructureDefaults(
  structure: MealPlanTemplate["structure"] | undefined
): MealPlanFormValues["structure"] {
  if (!structure?.days?.length) {
    return { days: [{ label: "Day 1", meals: [{ ...defaultMeal() }] }] };
  }
  return {
    days: structure.days.map((d) => ({
      ...d,
      meals: d.meals.map((m) => ({
        ...m,
        portion: m.portion ?? 1,
      })),
    })),
  };
}

function weekTemplateDays(): MealPlanFormValues["structure"]["days"] {
  return DAY_OF_WEEK_OPTIONS.map((d) => ({
    dayOfWeek: d.value,
    label: d.label,
    meals: [{ ...defaultMeal() }],
  }));
}

function firstMealPlanErrorMessage(
  errors: FieldErrors<MealPlanFormValues>
): string | undefined {
  function walk(e: unknown): string | undefined {
    if (!e || typeof e !== "object") return undefined;
    const rec = e as Record<string, unknown>;
    if (typeof rec.message === "string" && rec.message) return rec.message;
    for (const v of Object.values(rec)) {
      const m = walk(v);
      if (m) return m;
    }
    return undefined;
  }
  return walk(errors);
}

interface PlanBuilderProps {
  mode: "create" | "edit";
  defaultValues?: Partial<MealPlanTemplate>;
  onSubmit: (data: MealPlanInput, imageFile: File | null) => Promise<void>;
  isLoading: boolean;
  submitLabel?: string;
}

export function PlanBuilder({
  mode,
  defaultValues,
  onSubmit,
  isLoading,
  submitLabel = "Save Plan",
}: PlanBuilderProps) {
  const [activeDay, setActiveDay] = useState("0");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const previewRevokeRef = useRef<string | null>(null);
  const { data: recipes } = useRecipes();
  const { currencyCode } = useFormatCurrency();

  useEffect(() => {
    return () => {
      if (previewRevokeRef.current) {
        URL.revokeObjectURL(previewRevokeRef.current);
      }
    };
  }, []);

  function onCoverPicked(e: ChangeEvent<HTMLInputElement>) {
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

  const form = useForm<MealPlanFormValues, unknown, MealPlanInput>({
    resolver: zodResolver(mealPlanSchema),
    defaultValues: {
      title: defaultValues?.title ?? "",
      goalType: defaultValues?.goalType ?? "",
      dietType: defaultValues?.dietType ?? "",
      structure: withStructureDefaults(defaultValues?.structure),
      pricing: normalizePlanPricingForForm(defaultValues?.pricing),
    },
  });

  const days = useFieldArray({
    control: form.control,
    name: "structure.days",
  });

  function addDay() {
    days.append({
      label: `Day ${days.fields.length + 1}`,
      meals: [{ ...defaultMeal() }],
    });
    setActiveDay(String(days.fields.length));
  }

  function replaceWithWeekTemplate() {
    form.setValue("structure.days", weekTemplateDays());
    setActiveDay("0");
    toast.success("Replaced schedule with Monday–Sunday (one meal slot per day).");
  }

  const existingCoverUrl = defaultValues?.coverImageUrl?.trim()
    ? defaultValues.coverImageUrl
    : undefined;
  const displayCoverSrc = previewUrl ?? existingCoverUrl;

  async function submitPlan(data: MealPlanInput) {
    const check = validatePlanCoverImage({
      mode,
      existingCoverUrl,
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
      onSubmit={form.handleSubmit(submitPlan, (errors) => {
        const msg = firstMealPlanErrorMessage(errors);
        toast.error(
          msg ?? "Please fix the highlighted fields before submitting."
        );
      })}
      className="space-y-6"
    >
      <Card>
        <CardHeader>
          <CardTitle>Plan cover</CardTitle>
          <CardDescription>
            {mode === "create"
              ? "Upload a cover image (required)."
              : "Upload a new file to replace the cover, or keep the existing image."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="plan-cover-image">
              {mode === "create" ? "Cover image *" : "Cover image"}
            </Label>
            <Input
              id="plan-cover-image"
              type="file"
              accept="image/*"
              className="cursor-pointer"
              onChange={onCoverPicked}
            />
          </div>
          <div className="relative flex aspect-video w-full max-w-md items-center justify-center overflow-hidden rounded-lg border bg-muted">
            {displayCoverSrc ? (
              <Image
                src={displayCoverSrc}
                alt=""
                fill
                className="object-cover"
                unoptimized
                sizes="(max-width: 768px) 100vw, 448px"
              />
            ) : (
              <div className="flex flex-col items-center gap-2 p-8 text-muted-foreground">
                <ImageIcon className="h-10 w-10 opacity-50" />
                <span className="text-sm">No cover yet</span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Plan Info</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Title *</Label>
              <Input {...form.register("title")} placeholder="Plan title" />
              {form.formState.errors.title && (
                <p className="text-sm text-destructive">
                  {form.formState.errors.title.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label>Goal Type</Label>
              <Select
                value={form.watch("goalType") || ""}
                onValueChange={(v) => { if (v !== null) form.setValue("goalType", v); }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select goal">
                    {(v: string | null) =>
                      v
                        ? formatDisplayLabel(v, "")
                        : "Select goal"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {GOAL_TYPES.map((g) => (
                    <SelectItem key={g} value={g}>
                      {formatDisplayLabel(g, "")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Diet Type</Label>
              <Select
                value={form.watch("dietType") || ""}
                onValueChange={(v) => { if (v !== null) form.setValue("dietType", v); }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select diet">
                    {(v: string | null) =>
                      v
                        ? formatDisplayLabel(v, "")
                        : "Select diet"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {DIET_TYPES.map((d) => (
                    <SelectItem key={d} value={d}>
                      {formatDisplayLabel(d, "")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <CardTitle>Meal Structure</CardTitle>
            <CardDescription>
              Use Add dish for each recipe row. Repeat the same slot on multiple rows for
              several dishes in one meal (for example multiple breakfasts). Day of week
              (1 = Monday through 7 = Sunday) is optional metadata for scheduling.
            </CardDescription>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={replaceWithWeekTemplate}
            >
              Set Mon–Sun week
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={addDay}>
              <Plus className="mr-1 h-4 w-4" />
              Add day
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs value={activeDay} onValueChange={setActiveDay}>
            <TabsList className="flex-wrap h-auto">
              {days.fields.map((_, index) => (
                <TabsTrigger key={index} value={String(index)}>
                  Day {index + 1}
                </TabsTrigger>
              ))}
            </TabsList>
            {days.fields.map((dayField, dayIndex) => (
              <TabsContent key={dayField.id} value={String(dayIndex)}>
                <div className="space-y-4">
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <div className="flex flex-wrap gap-3 items-end">
                      <div className="space-y-1">
                        <Label className="text-xs">Day label</Label>
                        <Input
                          {...form.register(`structure.days.${dayIndex}.label`)}
                          placeholder="Day label"
                          className="w-44"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Day of week</Label>
                        <Select
                          value={
                            form.watch(`structure.days.${dayIndex}.dayOfWeek`) != null
                              ? String(form.watch(`structure.days.${dayIndex}.dayOfWeek`))
                              : "none"
                          }
                          onValueChange={(v) => {
                            if (v === "none") {
                              form.setValue(`structure.days.${dayIndex}.dayOfWeek`, undefined);
                            } else {
                              form.setValue(
                                `structure.days.${dayIndex}.dayOfWeek`,
                                Number(v)
                              );
                            }
                          }}
                        >
                          <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="Not set" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none">Not set</SelectItem>
                            {DAY_OF_WEEK_OPTIONS.map((d) => (
                              <SelectItem key={d.value} value={String(d.value)}>
                                {d.value} — {d.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    {days.fields.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          days.remove(dayIndex);
                          setActiveDay("0");
                        }}
                      >
                        <Trash2 className="mr-1 h-4 w-4" />
                        Remove day
                      </Button>
                    )}
                  </div>
                  <DayMeals
                    control={form.control}
                    setValue={form.setValue}
                    getValues={form.getValues}
                    dayIndex={dayIndex}
                    recipes={recipes ?? []}
                    register={form.register}
                  />
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Pricing</CardTitle>
          <CardDescription>
            All amounts are in {currencyCode} (tenant currency).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {(["breakfast", "lunch", "dinner"] as const).map((slot) => (
              <div key={slot} className="space-y-2">
                <Label className="capitalize">{slot}</Label>
                <div className="grid grid-cols-3 gap-4">
                  {DURATION_OPTIONS.map((dur) => (
                    <div key={dur} className="space-y-1">
                      <Label className="text-xs text-muted-foreground">
                        {dur}-day
                      </Label>
                      <Input
                        type="number"
                        placeholder="Price"
                        {...form.register(
                          `pricing.${slot}.${dur}`,
                          optionalNumberFromInput
                        )}
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button type="submit" disabled={isLoading}>
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}

const RECIPE_SELECT_PLACEHOLDER = "Select recipe";

/** Map HTML number input values to finite numbers for Zod `z.number()`. */
const optionalNumberFromInput = {
  setValueAs: (v: unknown) => {
    if (v === "" || v === null || v === undefined) return undefined;
    const n = typeof v === "number" ? v : Number(v);
    return Number.isFinite(n) ? n : undefined;
  },
};

function DayMeals({
  control,
  setValue,
  getValues,
  dayIndex,
  recipes,
  register,
}: {
  control: ReturnType<typeof useForm<MealPlanFormValues>>["control"];
  setValue: UseFormSetValue<MealPlanFormValues>;
  getValues: UseFormGetValues<MealPlanFormValues>;
  dayIndex: number;
  recipes: Recipe[];
  register: ReturnType<typeof useForm<MealPlanFormValues>>["register"];
}) {
  const meals = useFieldArray({
    control,
    name: `structure.days.${dayIndex}.meals`,
  });

  function mealPrefix(mealIndex: number) {
    return `structure.days.${dayIndex}.meals.${mealIndex}` as const;
  }

  function applyNutritionFromRecipe(mealIndex: number, recipeId: string) {
    const recipe = recipes.find((r) => r._id === recipeId);
    const n = recipe?.nutrition;
    if (!n) return;
    const p = mealPrefix(mealIndex);
    if (getValues(`${p}.calories`) === undefined && n.calories != null) {
      setValue(`${p}.calories`, n.calories);
    }
    if (getValues(`${p}.protein`) === undefined && n.protein != null) {
      setValue(`${p}.protein`, n.protein);
    }
    if (getValues(`${p}.carbs`) === undefined && n.carbs != null) {
      setValue(`${p}.carbs`, n.carbs);
    }
    if (getValues(`${p}.fat`) === undefined && n.fat != null) {
      setValue(`${p}.fat`, n.fat);
    }
  }

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto pb-1 -mx-1 px-1">
        <div className="space-y-3 min-w-[min(100%,520px)]">
          {meals.fields.map((mealField, mealIndex) => (
            <div
              key={mealField.id}
              className="rounded-md border p-3 space-y-3 bg-muted/20"
            >
              <div className="flex flex-wrap items-end gap-x-2 gap-y-3">
                <div className="space-y-1 w-[130px] shrink-0">
                  <Label className="text-xs">Slot</Label>
                  <Controller
                    control={control}
                    name={`structure.days.${dayIndex}.meals.${mealIndex}.slot`}
                    render={({ field }) => (
                      <Select
                        value={field.value}
                        onValueChange={(v) => {
                          if (v !== null) field.onChange(v);
                        }}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Slot">
                            {(v: string | null) =>
                              v ? formatDisplayLabel(v, "") : "Slot"}
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          {MEAL_SLOTS.map((s) => (
                            <SelectItem key={s} value={s}>
                              {formatDisplayLabel(s, "")}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>
                <div className="space-y-1 flex-1 min-w-[200px]">
                  <Label className="text-xs">Recipe</Label>
                  <Controller
                    control={control}
                    name={`structure.days.${dayIndex}.meals.${mealIndex}.recipeId`}
                    render={({ field }) => (
                      <Select
                        value={field.value || undefined}
                        onValueChange={(v) => {
                          if (v !== null) field.onChange(v);
                          if (v) applyNutritionFromRecipe(mealIndex, v);
                        }}
                      >
                        <SelectTrigger className="w-full min-w-0">
                          <SelectValue placeholder={RECIPE_SELECT_PLACEHOLDER}>
                            {(value: string | null) => {
                              if (value == null || value === "") {
                                return RECIPE_SELECT_PLACEHOLDER;
                              }
                              const title = recipes.find((r) => r._id === value)
                                ?.title;
                              return title ?? value;
                            }}
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          {recipes.map((r) => (
                            <SelectItem key={r._id} value={r._id}>
                              {r.title}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>
                <div className="space-y-1 w-20 shrink-0">
                  <Label className="text-xs">Portion</Label>
                  <Input
                    type="number"
                    step="any"
                    {...register(
                      `${mealPrefix(mealIndex)}.portion`,
                      optionalNumberFromInput
                    )}
                    placeholder="1"
                  />
                </div>
                <div className="flex gap-1 ml-auto shrink-0">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    title="Duplicate row"
                    onClick={() => {
                      const row = getValues(mealPrefix(mealIndex));
                      meals.append({
                        ...row,
                        recipeId: row.recipeId ?? "",
                      });
                    }}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                  {meals.fields.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      title="Remove row"
                      onClick={() => meals.remove(mealIndex)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <div className="space-y-1">
                  <Label className="text-xs">Calories</Label>
                  <Input
                    type="number"
                    step="any"
                    {...register(
                      `${mealPrefix(mealIndex)}.calories`,
                      optionalNumberFromInput
                    )}
                    placeholder="—"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Protein (g)</Label>
                  <Input
                    type="number"
                    step="any"
                    {...register(
                      `${mealPrefix(mealIndex)}.protein`,
                      optionalNumberFromInput
                    )}
                    placeholder="—"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Carbs (g)</Label>
                  <Input
                    type="number"
                    step="any"
                    {...register(
                      `${mealPrefix(mealIndex)}.carbs`,
                      optionalNumberFromInput
                    )}
                    placeholder="—"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Fat (g)</Label>
                  <Input
                    type="number"
                    step="any"
                    {...register(
                      `${mealPrefix(mealIndex)}.fat`,
                      optionalNumberFromInput
                    )}
                    placeholder="—"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() =>
          meals.append({ slot: "lunch", recipeId: "", portion: 1 })
        }
      >
        <Plus className="mr-1 h-4 w-4" />
        Add dish
      </Button>
    </div>
  );
}
