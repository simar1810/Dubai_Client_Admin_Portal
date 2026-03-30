"use client";

import { useRouter } from "next/navigation";
import { Plus, Dumbbell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";

export default function WorkoutsPage() {
  const router = useRouter();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Workouts"
        description="Manage workout routines"
        actions={
          <Button onClick={() => router.push("/workouts/new")}>
            <Plus className="mr-1 h-4 w-4" />
            Create Workout
          </Button>
        }
      />

      <EmptyState
        icon={Dumbbell}
        title="No workouts yet"
        description="Create your first workout routine to assign to clients."
        action={{
          label: "Create Workout",
          onClick: () => router.push("/workouts/new"),
        }}
      />
    </div>
  );
}
