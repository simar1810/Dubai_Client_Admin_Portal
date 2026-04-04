"use client";

import { useState } from "react";
import { Activity } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { PageHeader } from "@/components/shared/page-header";
import { DataTable, type Column } from "@/components/shared/data-table";
import { SearchInput } from "@/components/shared/search-input";
import { EmptyState } from "@/components/shared/empty-state";
import { useExercises, useExerciseSearch } from "@/hooks/queries/use-exercises";
import { formatDisplayLabel } from "@/lib/utils";
import type { Exercise } from "@/types/models";

const difficultyColors: Record<string, "default" | "secondary" | "destructive"> = {
  beginner: "default",
  intermediate: "secondary",
  expert: "destructive",
};

export default function ExercisesPage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string>("all");
  const [bodyPart, setBodyPart] = useState<string>("all");
  const [selected, setSelected] = useState<Exercise | null>(null);
  const [page, setPage] = useState(1);

  const { data: listData, isLoading: listLoading } = useExercises({
    page,
    limit: 20,
    category: category !== "all" ? category : undefined,
    bodyPart: bodyPart !== "all" ? bodyPart : undefined,
  });

  const { data: searchResults, isLoading: searchLoading } =
    useExerciseSearch(search, {
      category: category !== "all" ? category : undefined,
      bodyPart: bodyPart !== "all" ? bodyPart : undefined,
    });

  const exercises = search ? searchResults ?? [] : listData?.exercises ?? [];
  const isLoading = search ? searchLoading : listLoading;

  const columns: Column<Exercise>[] = [
    {
      header: "Name",
      cell: (row) => <span className="font-medium">{row.name}</span>,
    },
    {
      header: "Body Part",
      cell: (row) => formatDisplayLabel(row.bodyPart, ""),
    },
    {
      header: "Target",
      cell: (row) => formatDisplayLabel(row.target, ""),
    },
    {
      header: "Equipment",
      cell: (row) => formatDisplayLabel(row.equipment, ""),
    },
    {
      header: "Difficulty",
      cell: (row) => (
        <Badge variant={difficultyColors[row.difficulty] || "secondary"}>
          {formatDisplayLabel(row.difficulty, "")}
        </Badge>
      ),
    },
    {
      header: "Category",
      cell: (row) => formatDisplayLabel(row.category, ""),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Exercise Library"
        description="Browse the global exercise collection"
      />

      <div className="flex flex-wrap items-center gap-3">
        <div className="w-64">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search exercises..."
          />
        </div>
        <Select value={category} onValueChange={(v) => { if (v !== null) setCategory(v); }}>
          <SelectTrigger className="w-36">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {["strength", "cardio", "flexibility", "balance"].map((c) => (
              <SelectItem key={c} value={c}>
                {formatDisplayLabel(c, "")}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={bodyPart} onValueChange={(v) => { if (v !== null) setBodyPart(v); }}>
          <SelectTrigger className="w-36">
            <SelectValue placeholder="Body Part" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Parts</SelectItem>
            {["chest", "back", "shoulders", "arms", "legs", "core"].map(
              (bp) => (
                <SelectItem key={bp} value={bp}>
                  {formatDisplayLabel(bp, "")}
                </SelectItem>
              )
            )}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          {!isLoading && exercises.length === 0 ? (
            <EmptyState
              icon={Activity}
              title="No exercises found"
              description="Try a different search term or filter."
            />
          ) : (
            <DataTable
              columns={columns}
              data={exercises}
              isLoading={isLoading}
              onRowClick={(row) => setSelected(row)}
              onPageChange={setPage}
            />
          )}
        </div>

        <div>
          {selected ? (
            <Card>
              <CardHeader>
                <CardTitle>{selected.name}</CardTitle>
                <CardDescription>
                  {formatDisplayLabel(selected.bodyPart, "")} |{" "}
                  {formatDisplayLabel(selected.target, "")}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  <Badge>{formatDisplayLabel(selected.difficulty, "")}</Badge>
                  <Badge variant="outline">
                    {formatDisplayLabel(selected.equipment, "")}
                  </Badge>
                  <Badge variant="outline">
                    {formatDisplayLabel(selected.category, "")}
                  </Badge>
                </div>
                {selected.description && (
                  <p className="text-sm">{selected.description}</p>
                )}
                {selected.secondaryMuscles?.length > 0 && (
                  <div>
                    <p className="text-sm font-medium mb-1">Secondary Muscles</p>
                    <div className="flex flex-wrap gap-1">
                      {selected.secondaryMuscles.map((m) => (
                        <Badge key={m} variant="secondary" className="text-xs">
                          {formatDisplayLabel(m, "")}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
                {selected.instructions?.length > 0 && (
                  <div>
                    <p className="text-sm font-medium mb-1">Instructions</p>
                    <ScrollArea className="h-48">
                      <ol className="list-decimal list-inside text-sm space-y-1">
                        {selected.instructions.map((inst, i) => (
                          <li key={i}>{inst}</li>
                        ))}
                      </ol>
                    </ScrollArea>
                  </div>
                )}
                {selected.videoLink && (
                  <a
                    href={selected.videoLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-primary hover:underline"
                  >
                    Watch video
                  </a>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="flex items-center justify-center h-48 text-muted-foreground">
                Select an exercise to see details
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
