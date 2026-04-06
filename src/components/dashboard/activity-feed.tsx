"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { FileText, Bell, ArrowRight } from "lucide-react";
import { formatDisplayLabel, formatRelative } from "@/lib/utils";
import { useLogs } from "@/hooks/queries/use-logs";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export function ActivityFeed() {
  const { data, isLoading } = useLogs(1, 10);

  const items = [
    ...(data?.approvalLogs?.map((log) => ({
      id: log._id,
      type: "approval" as const,
      description: `${formatDisplayLabel(log.action, "")} on ${formatDisplayLabel(log.entityType, "")} ${log.entityId}`,
      date: log.at || log.createdAt,
      by:
        typeof log.by === "object" && log.by !== null
          ? (log.by as { name?: string }).name || "Staff"
          : "Staff",
    })) ?? []),
    ...(data?.notificationLogs?.map((log) => ({
      id: log._id,
      type: "notification" as const,
      description: `${formatDisplayLabel(log.channel, "")} notification (${formatDisplayLabel(log.status, "")})`,
      date: log.createdAt,
      by: log.templateRef,
    })) ?? []),
  ].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>Latest logs and actions</CardDescription>
        </div>
        <Button
          variant="ghost"
          size="sm"
          nativeButton={false}
          render={<Link href="/logs" />}
        >
          View all
          <ArrowRight className="ml-1 h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3">
                <Skeleton className="h-8 w-8 rounded" />
                <div className="flex-1 space-y-1">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <p className="text-center text-sm text-muted-foreground py-8">
            No recent activity
          </p>
        ) : (
          <ScrollArea className="h-[300px]">
            <div className="space-y-4">
              {items.map((item) => (
                <div key={item.id} className="flex items-start gap-3">
                  <div className="mt-0.5 rounded bg-muted p-1.5">
                    {item.type === "approval" ? (
                      <FileText className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <Bell className="h-4 w-4 text-muted-foreground" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm truncate">{item.description}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="secondary" className="text-xs">
                        {item.type}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {formatRelative(item.date)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
}
