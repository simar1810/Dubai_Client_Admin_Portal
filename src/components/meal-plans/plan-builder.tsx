"use client";

import { useState } from "react";
import { useForm, useFieldArray, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, Plus, Trash2, X } from "lucide-react";
import { mealPlanSchema, type MealPlanInput } from "@/lib/validations/meal-plan";
import { GOAL_TYPES, DIET_TYPES, MEAL_SLOTS, DURATION_OPTIONS } from "@/lib/constants";
import { useRecipes } from "@/hooks/queries/use-recipes";
import type { MealPlanTemplate } from "@/types/models";

interface PlanBuilderProps {
  defaultValues?: Partial<MealPlanTemplate>;
  onSubmit: (data: MealPlanInput) => Promise<void>;
  isLoading: boolean;
  submitLabel?: string;
}

export function PlanBuilder({
  defaultValues,
  onSubmit,
  isLoading,
  submitLabel = "Save Plan",
}: PlanBuilderProps) {
  const [activeDay, setActiveDay] = useState("0");
  const { data: recipes } = useRecipes();

  const form = useForm<MealPlanInput>({
    resolver: zodResolver(mealPlanSchema),
    defaultValues: {
      title: defaultValues?.title ?? "",
      goalType: defaultValues?.goalType ?? "",
      dietType: defaultValues?.dietType ?? "",
      structure: defaultValues?.structure ?? {
        days: [{ label: "Day 1", meals: [{ slot: "breakfast", recipeId: "" }] }],
      },
      pricing: defaultValues?.pricing ?? {},
    },
  });

  const days = useFieldArray({
    control: form.control,
    name: "structure.days",
  });

  function addDay() {
    days.append({
      label: `Day ${days.fields.length + 1}`,
      meals: [{ slot: "breakfast", recipeId: "" }],
    });
    setActiveDay(String(days.fields.length));
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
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
                  <SelectValue placeholder="Select goal" />
                </SelectTrigger>
                <SelectContent>
                  {GOAL_TYPES.map((g) => (
                    <SelectItem key={g} value={g}>
                      {g.replace("_", " ")}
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
                  <SelectValue placeholder="Select diet" />
                </SelectTrigger>
                <SelectContent>
                  {DIET_TYPES.map((d) => (
                    <SelectItem key={d} value={d}>
                      {d.charAt(0).toUpperCase() + d.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Meal Structure</CardTitle>
          <Button type="button" variant="outline" size="sm" onClick={addDay}>
            <Plus className="mr-1 h-4 w-4" />
            Add Day
          </Button>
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
                  <div className="flex items-center justify-between">
                    <Input
                      {...form.register(`structure.days.${dayIndex}.label`)}
                      placeholder="Day label"
                      className="w-48"
                    />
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
                        Remove Day
                      </Button>
                    )}
                  </div>
                  <DayMeals
                    control={form.control}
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
                        {...form.register(`pricing.${slot}.${dur}`)}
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

function DayMeals({
  control,
  dayIndex,
  recipes,
  register,
}: {
  control: ReturnType<typeof useForm<MealPlanInput>>["control"];
  dayIndex: number;
  recipes: { _id: string; title: string }[];
  register: ReturnType<typeof useForm<MealPlanInput>>["register"];
}) {
  const meals = useFieldArray({
    control,
    name: `structure.days.${dayIndex}.meals`,
  });

  return (
    <div className="space-y-3">
      {meals.fields.map((mealField, mealIndex) => (
        <div
          key={mealField.id}
          className="grid grid-cols-12 gap-2 items-end rounded-md border p-3"
        >
          <div className="col-span-3 space-y-1">
            <Label className="text-xs">Slot</Label>
            <Controller
              control={control}
              name={`structure.days.${dayIndex}.meals.${mealIndex}.slot`}
              render={({ field }) => (
                <Select value={field.value} onValueChange={(v) => { if (v !== null) field.onChange(v); }}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {MEAL_SLOTS.map((s) => (
                      <SelectItem key={s} value={s}>
                        {s.charAt(0).toUpperCase() + s.slice(1)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>
          <div className="col-span-4 space-y-1">
            <Label className="text-xs">Recipe</Label>
            <Controller
              control={control}
              name={`structure.days.${dayIndex}.meals.${mealIndex}.recipeId`}
              render={({ field }) => (
                <Select value={field.value} onValueChange={(v) => { if (v !== null) field.onChange(v); }}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select recipe" />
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
          <div className="col-span-2 space-y-1">
            <Label className="text-xs">Calories</Label>
            <Input
              type="number"
              {...register(
                `structure.days.${dayIndex}.meals.${mealIndex}.calories`
              )}
              placeholder="0"
            />
          </div>
          <div className="col-span-2 space-y-1">
            <Label className="text-xs">Protein</Label>
            <Input
              type="number"
              {...register(
                `structure.days.${dayIndex}.meals.${mealIndex}.protein`
              )}
              placeholder="0"
            />
          </div>
          <div className="col-span-1 flex justify-end">
            {meals.fields.length > 1 && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => meals.remove(mealIndex)}
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      ))}
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() =>
          meals.append({ slot: "lunch", recipeId: "" })
        }
      >
        <Plus className="mr-1 h-4 w-4" />
        Add Meal
      </Button>
    </div>
  );
}
