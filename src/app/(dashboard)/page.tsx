"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Plus, UtensilsCrossed, CalendarDays } from "lucide-react";
import { KpiCards } from "@/components/dashboard/kpi-cards";
import { ActivityFeed } from "@/components/dashboard/activity-feed";
import { useDashboard } from "@/hooks/queries/use-dashboard";
import { useAuthStore } from "@/stores/auth-store";

export default function DashboardPage() {
  const router = useRouter();
  const { data, isLoading } = useDashboard();
  const user = useAuthStore((s) => s.user);

  const greeting = (() => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  })();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          {greeting}, {user?.name || "Admin"}
        </p>
      </div>

      <KpiCards data={data} isLoading={isLoading} />

      <div className="flex flex-wrap gap-2">
        <Button onClick={() => router.push("/clients")} size="sm">
          <Plus className="mr-1 h-4 w-4" />
          Add Client
        </Button>
        <Button
          variant="outline"
          onClick={() => router.push("/recipes/new")}
          size="sm"
        >
          <UtensilsCrossed className="mr-1 h-4 w-4" />
          Add Recipe
        </Button>
        <Button
          variant="outline"
          onClick={() => router.push("/meal-plans/new")}
          size="sm"
        >
          <CalendarDays className="mr-1 h-4 w-4" />
          Create Meal Plan
        </Button>
      </div>

      <ActivityFeed />
    </div>
  );
}
