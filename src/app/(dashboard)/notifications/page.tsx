"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Bell, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2 } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { DataTable, type Column } from "@/components/shared/data-table";
import { EmptyState } from "@/components/shared/empty-state";
import {
  useNotifications,
  useSendNotification,
} from "@/hooks/queries/use-notifications";
import {
  sendNotificationSchema,
  type SendNotificationInput,
} from "@/lib/validations/notification";
import { formatDateTime, formatDisplayLabel } from "@/lib/utils";
import type { NotificationTemplate, NotificationLog } from "@/types/models";

const statusColors: Record<string, "default" | "secondary" | "destructive"> = {
  queued: "secondary",
  sent: "default",
  failed: "destructive",
};

export default function NotificationsPage() {
  const { data, isLoading } = useNotifications();
  const sendNotification = useSendNotification();
  const [dialogOpen, setDialogOpen] = useState(false);

  const form = useForm<SendNotificationInput>({
    resolver: zodResolver(sendNotificationSchema),
    defaultValues: {
      userId: "",
      channel: "whatsapp",
      templateRef: "",
    },
  });

  async function onSubmit(formData: SendNotificationInput) {
    try {
      await sendNotification.mutateAsync(formData);
      toast.success("Notification queued");
      setDialogOpen(false);
      form.reset();
    } catch {
      toast.error("Failed to send notification");
    }
  }

  const templateColumns: Column<NotificationTemplate>[] = [
    {
      header: "Channel",
      cell: (row) => (
        <Badge variant="outline">{formatDisplayLabel(row.channel, "")}</Badge>
      ),
    },
    { header: "Template ID", cell: (row) => row.templateId || "-" },
    { header: "Subject", cell: (row) => row.subject || "-" },
    {
      header: "Variables",
      cell: (row) => (
        <div className="flex flex-wrap gap-1">
          {row.variables.map((v) => (
            <Badge key={v} variant="secondary" className="text-xs">
              {v}
            </Badge>
          ))}
        </div>
      ),
    },
  ];

  const logColumns: Column<NotificationLog>[] = [
    { header: "User ID", cell: (row) => row.userId.slice(-8) },
    {
      header: "Channel",
      cell: (row) => formatDisplayLabel(row.channel, ""),
    },
    { header: "Template", accessorKey: "templateRef" },
    {
      header: "Status",
      cell: (row) => (
        <Badge variant={statusColors[row.status]}>
          {formatDisplayLabel(row.status, "")}
        </Badge>
      ),
    },
    {
      header: "Sent At",
      cell: (row) => formatDateTime(row.createdAt),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications"
        description="Manage templates and send notifications"
        actions={
          <Button onClick={() => setDialogOpen(true)}>
            <Send className="mr-1 h-4 w-4" />
            Send Notification
          </Button>
        }
      />

      <Tabs defaultValue="templates">
        <TabsList>
          <TabsTrigger value="templates">Templates</TabsTrigger>
          <TabsTrigger value="logs">Logs</TabsTrigger>
        </TabsList>

        <TabsContent value="templates" className="mt-4">
          {!isLoading && (!data?.templates || data.templates.length === 0) ? (
            <EmptyState
              icon={Bell}
              title="No notification templates"
              description="Templates will appear here when configured."
            />
          ) : (
            <DataTable
              columns={templateColumns}
              data={data?.templates ?? []}
              isLoading={isLoading}
            />
          )}
        </TabsContent>

        <TabsContent value="logs" className="mt-4">
          {!isLoading && (!data?.logs || data.logs.length === 0) ? (
            <EmptyState
              icon={Bell}
              title="No notification logs"
              description="Sent notifications will appear here."
            />
          ) : (
            <DataTable
              columns={logColumns}
              data={data?.logs ?? []}
              isLoading={isLoading}
            />
          )}
        </TabsContent>
      </Tabs>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Send Notification</DialogTitle>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label>User ID *</Label>
              <Input
                {...form.register("userId")}
                placeholder="Enter user ID"
              />
              {form.formState.errors.userId && (
                <p className="text-sm text-destructive">
                  {form.formState.errors.userId.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label>Channel *</Label>
              <Select
                value={form.watch("channel")}
                onValueChange={(v) => { if (v !== null) form.setValue("channel", v); }}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="whatsapp">WhatsApp</SelectItem>
                  <SelectItem value="email">Email</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Template Reference *</Label>
              <Input
                {...form.register("templateRef")}
                placeholder="Template ref"
              />
            </div>
            <div className="space-y-2">
              <Label>Payload (JSON)</Label>
              <Textarea
                rows={3}
                placeholder='{"key": "value"}'
                className="font-mono text-sm"
                onChange={(e) => {
                  try {
                    const parsed = JSON.parse(e.target.value);
                    form.setValue("payload", parsed);
                  } catch {
                    // user still typing
                  }
                }}
              />
            </div>
            <Button
              type="submit"
              className="w-full"
              disabled={sendNotification.isPending}
            >
              {sendNotification.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Send
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
