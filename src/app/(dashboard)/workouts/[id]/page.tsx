"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";

export default function EditWorkoutPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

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
      <PageHeader title="Edit Workout" description={`Workout ${id}`} />
      <Card>
        <CardHeader>
          <CardTitle>Workout Editor</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Workout editing interface. Load workout data via workout mapping API.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
