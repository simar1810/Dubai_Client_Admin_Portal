"use client";

import { Users, CreditCard, CheckCircle } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/shared/page-header";
import { UserTypeChart, SubscriptionStatusChart } from "@/components/dashboard/charts";
import { useReports, useAnalytics } from "@/hooks/queries/use-reports";

export default function ReportsPage() {
  const { data: reports, isLoading: reportsLoading } = useReports();
  const { data: analytics, isLoading: analyticsLoading } = useAnalytics();

  const isLoading = reportsLoading || analyticsLoading;

  const kpis = [
    {
      title: "Total Users",
      value: reports?.userCount ?? 0,
      icon: Users,
    },
    {
      title: "Active Subscriptions",
      value: reports?.activeSubscriptions ?? 0,
      icon: CreditCard,
    },
    {
      title: "Meal Confirmations",
      value: analytics?.totalMealConfirmations ?? 0,
      icon: CheckCircle,
    },
  ];

  const subStatusData = [
    { name: "Active", value: reports?.activeSubscriptions ?? 0 },
    { name: "Other", value: Math.max(0, (reports?.userCount ?? 0) - (reports?.activeSubscriptions ?? 0)) },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports & Analytics"
        description="Overview of your tenant data"
      />

      <div className="grid gap-4 md:grid-cols-3">
        {kpis.map((kpi) => (
          <Card key={kpi.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">
                {kpi.title}
              </CardTitle>
              <kpi.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-8 w-20" />
              ) : (
                <div className="text-2xl font-bold">
                  {kpi.value.toLocaleString()}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {!isLoading && (
        <div className="grid gap-6 md:grid-cols-2">
          <UserTypeChart
            customerCount={Math.max(
              0,
              (reports?.userCount ?? 0) - 2
            )}
            staffCount={2}
          />
          <SubscriptionStatusChart data={subStatusData} />
        </div>
      )}
    </div>
  );
}
