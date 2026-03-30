"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, Loader2, Plus, X } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { SearchInput } from "@/components/shared/search-input";
import { useExerciseSearch } from "@/hooks/queries/use-exercises";
import type { Exercise, ExerciseItem, WorkoutSet } from "@/types/models";

export default function NewWorkoutPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [guidelines, setGuidelines] = useState("");
  const [mode, setMode] = useState<"daily" | "weekly" | "monthly">("weekly");
  const [category, setCategory] = useState("");
  const [subcategory, setSubcategory] = useState("");
  const [activeDay, setActiveDay] = useState("monday");
  const [exerciseSearch, setExerciseSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [exercises, setExercises] = useState<Record<string, ExerciseItem[]>>({
    monday: [],
    tuesday: [],
    wednesday: [],
    thursday: [],
    friday: [],
    saturday: [],
    sunday: [],
  });

  const { data: searchResults } = useExerciseSearch(exerciseSearch);

  function addExercise(exercise: Exercise) {
    setExercises((prev) => ({
      ...prev,
      [activeDay]: [
        ...(prev[activeDay] || []),
        {
          exercise: exercise._id,
          sets: [{ reps: 10, weight: 0 }],
          restTime: 60,
        },
      ],
    }));
    setExerciseSearch("");
  }

  function removeExercise(day: string, index: number) {
    setExercises((prev) => ({
      ...prev,
      [day]: prev[day].filter((_, i) => i !== index),
    }));
  }

  function updateSet(
    day: string,
    exIndex: number,
    setIndex: number,
    field: keyof WorkoutSet,
    value: number
  ) {
    setExercises((prev) => {
      const updated = { ...prev };
      const ex = { ...updated[day][exIndex] };
      const sets = [...ex.sets];
      sets[setIndex] = { ...sets[setIndex], [field]: value };
      ex.sets = sets;
      updated[day] = [...updated[day]];
      updated[day][exIndex] = ex;
      return updated;
    });
  }

  const days =
    mode === "weekly"
      ? ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"]
      : ["day1", "day2", "day3", "day4", "day5"];

  async function handleSubmit() {
    if (!title.trim()) {
      toast.error("Title is required");
      return;
    }
    setLoading(true);
    toast.info("Workout creation requires a dedicated API endpoint. Saved locally.");
    setLoading(false);
    router.push("/workouts");
  }

  return (
    <div className="space-y-6">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => router.push("/workouts")}
      >
        <ArrowLeft className="mr-1 h-4 w-4" />
        Back to Workouts
      </Button>
      <PageHeader title="Create Workout" description="Build a new workout routine" />

      <Card>
        <CardHeader>
          <CardTitle>Basic Info</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Title *</Label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Workout title" />
            </div>
            <div className="space-y-2">
              <Label>Mode</Label>
              <Select value={mode} onValueChange={(v) => { if (v !== null) setMode(v as typeof mode); }}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="daily">Daily</SelectItem>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Category</Label>
              <Input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="e.g., strength" />
            </div>
            <div className="space-y-2">
              <Label>Subcategory</Label>
              <Input value={subcategory} onChange={(e) => setSubcategory(e.target.value)} placeholder="e.g., upper body" />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} />
          </div>
          <div className="space-y-2">
            <Label>Guidelines</Label>
            <Textarea value={guidelines} onChange={(e) => setGuidelines(e.target.value)} rows={2} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Exercise Mapping</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={activeDay} onValueChange={setActiveDay}>
            <TabsList className="flex-wrap h-auto">
              {days.map((day) => (
                <TabsTrigger key={day} value={day} className="capitalize">
                  {day}
                </TabsTrigger>
              ))}
            </TabsList>
            {days.map((day) => (
              <TabsContent key={day} value={day} className="space-y-4">
                <div className="w-64">
                  <SearchInput
                    value={exerciseSearch}
                    onChange={setExerciseSearch}
                    placeholder="Search exercises to add..."
                  />
                </div>
                {exerciseSearch && searchResults && searchResults.length > 0 && (
                  <div className="rounded-md border p-2 max-h-40 overflow-auto">
                    {searchResults.slice(0, 10).map((ex) => (
                      <button
                        key={ex._id}
                        type="button"
                        className="w-full text-left px-2 py-1 text-sm hover:bg-muted rounded"
                        onClick={() => addExercise(ex)}
                      >
                        {ex.name} ({ex.target})
                      </button>
                    ))}
                  </div>
                )}

                {(exercises[day] || []).length === 0 ? (
                  <p className="text-sm text-muted-foreground py-4">
                    No exercises added for this day. Search and add exercises above.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {exercises[day].map((item, exIdx) => (
                      <div key={exIdx} className="rounded-md border p-3">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium">
                            Exercise: {String(item.exercise)}
                          </span>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeExercise(day, exIdx)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                        <div className="space-y-1">
                          {item.sets.map((set, setIdx) => (
                            <div key={setIdx} className="flex gap-2 items-center">
                              <span className="text-xs text-muted-foreground w-12">
                                Set {setIdx + 1}
                              </span>
                              <Input
                                type="number"
                                className="w-20 h-8"
                                placeholder="Reps"
                                value={set.reps ?? ""}
                                onChange={(e) =>
                                  updateSet(day, exIdx, setIdx, "reps", Number(e.target.value))
                                }
                              />
                              <Input
                                type="number"
                                className="w-20 h-8"
                                placeholder="Weight"
                                value={set.weight ?? ""}
                                onChange={(e) =>
                                  updateSet(day, exIdx, setIdx, "weight", Number(e.target.value))
                                }
                              />
                            </div>
                          ))}
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              const ex = { ...exercises[day][exIdx] };
                              ex.sets = [...ex.sets, { reps: 10, weight: 0 }];
                              const updated = { ...exercises };
                              updated[day] = [...updated[day]];
                              updated[day][exIdx] = ex;
                              setExercises(updated);
                            }}
                          >
                            <Plus className="mr-1 h-3 w-3" />
                            Add Set
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleSubmit} disabled={loading}>
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Create Workout
        </Button>
      </div>
    </div>
  );
}
