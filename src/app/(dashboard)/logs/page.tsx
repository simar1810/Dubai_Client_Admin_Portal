"use client";

import { useState } from "react";
import { FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader } from "@/components/shared/page-header";
import { DataTable, type Column } from "@/components/shared/data-table";
import { EmptyState } from "@/components/shared/empty-state";
import { useLogs } from "@/hooks/queries/use-logs";
import { formatDateTime, formatDisplayLabel } from "@/lib/utils";
import type { ApprovalLog, NotificationLog, User } from "@/types/models";

export default function LogsPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useLogs(page, 20);

  const approvalColumns: Column<ApprovalLog>[] = [
    {
      header: "Type",
      cell: (row) => (
        <Badge variant="outline">{formatDisplayLabel(row.entityType, "")}</Badge>
      ),
    },
    {
      header: "Entity ID",
      cell: (row) => (
        <code className="text-xs">{row.entityId.slice(-8)}</code>
      ),
    },
    {
      header: "Action",
      cell: (row) => formatDisplayLabel(row.action, ""),
    },
    {
      header: "By",
      cell: (row) => {
        const user = row.by as User;
        return typeof user === "object" ? user.name || "Staff" : "Staff";
      },
    },
    {
      header: "Date",
      cell: (row) => formatDateTime(row.at || row.createdAt),
    },
    {
      header: "Notes",
      cell: (row) => (
        <span className="text-sm text-muted-foreground truncate max-w-32 block">
          {row.notes || "-"}
        </span>
      ),
    },
  ];

  const notifColumns: Column<NotificationLog>[] = [
    {
      header: "User ID",
      cell: (row) => <code className="text-xs">{row.userId.slice(-8)}</code>,
    },
    {
      header: "Channel",
      cell: (row) => formatDisplayLabel(row.channel, ""),
    },
    { header: "Template", accessorKey: "templateRef" },
    {
      header: "Status",
      cell: (row) => {
        const variant =
          row.status === "sent"
            ? "default"
            : row.status === "failed"
              ? "destructive"
              : "secondary";
        return (
          <Badge variant={variant}>{formatDisplayLabel(row.status, "")}</Badge>
        );
      },
    },
    {
      header: "Date",
      cell: (row) => formatDateTime(row.createdAt),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Activity Logs" description="View approval and notification history" />

      <Tabs defaultValue="approval">
        <TabsList>
          <TabsTrigger value="approval">Approval Logs</TabsTrigger>
          <TabsTrigger value="notification">Notification Logs</TabsTrigger>
        </TabsList>

        <TabsContent value="approval" className="mt-4">
          {!isLoading &&
          (!data?.approvalLogs || data.approvalLogs.length === 0) ? (
            <EmptyState
              icon={FileText}
              title="No approval logs"
              description="Approval actions will appear here."
            />
          ) : (
            <DataTable
              columns={approvalColumns}
              data={data?.approvalLogs ?? []}
              pagination={data?.pagination}
              onPageChange={setPage}
              isLoading={isLoading}
            />
          )}
        </TabsContent>

        <TabsContent value="notification" className="mt-4">
          {!isLoading &&
          (!data?.notificationLogs || data.notificationLogs.length === 0) ? (
            <EmptyState
              icon={FileText}
              title="No notification logs"
              description="Notification history will appear here."
            />
          ) : (
            <DataTable
              columns={notifColumns}
              data={data?.notificationLogs ?? []}
              pagination={data?.pagination}
              onPageChange={setPage}
              isLoading={isLoading}
            />
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
