"use client";

import { useState, useMemo } from "react";
import { toast } from "sonner";
import { CreditCard } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PageHeader } from "@/components/shared/page-header";
import { DataTable, type Column } from "@/components/shared/data-table";
import { SearchInput } from "@/components/shared/search-input";
import { EmptyState } from "@/components/shared/empty-state";
import {
  useSubscriptions,
  useUpdateSubscription,
} from "@/hooks/queries/use-subscriptions";
import { useFormatCurrency } from "@/hooks/use-format-currency";
import { formatDate, formatDisplayLabel } from "@/lib/utils";
import type { Subscription, User, MealPlanTemplate } from "@/types/models";

const statusColors: Record<string, string> = {
  active: "default",
  past_due: "secondary",
  canceled: "secondary",
  expired: "secondary",
};

export default function SubscriptionsPage() {
  const { formatMoney } = useFormatCurrency();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const { data, isLoading } = useSubscriptions(page, 20);
  const updateSub = useUpdateSubscription();

  const filtered = useMemo(() => {
    let list = data?.list ?? [];
    if (search) {
      const q = search.toLowerCase();
      list = list.filter((s) => {
        const user = s.userId as User;
        return (
          user?.name?.toLowerCase().includes(q) ||
          user?.phone?.includes(q)
        );
      });
    }
    if (statusFilter !== "all") {
      list = list.filter((s) => s.status === statusFilter);
    }
    return list;
  }, [data?.list, search, statusFilter]);

  async function handleStatusChange(subId: string, status: string) {
    try {
      await updateSub.mutateAsync({ subscriptionId: subId, status });
      toast.success("Subscription updated");
    } catch {
      toast.error("Failed to update subscription");
    }
  }

  const columns: Column<Subscription>[] = [
    {
      header: "Client",
      cell: (row) => {
        const user = row.userId as User;
        return (
          <div>
            <p className="font-medium">{user?.name || "Unknown"}</p>
            <p className="text-xs text-muted-foreground">{user?.phone}</p>
          </div>
        );
      },
    },
    {
      header: "Plan",
      cell: (row) => {
        const plan = row.templateId as MealPlanTemplate;
        return plan?.title || String(row.templateId);
      },
    },
    {
      header: "Amount",
      cell: (row) => formatMoney(row.amount),
    },
    {
      header: "Type",
      cell: (row) => (
        <Badge variant="outline">{formatDisplayLabel(row.type, "")}</Badge>
      ),
    },
    {
      header: "Status",
      cell: (row) => (
        <Select
          value={row.status}
          onValueChange={(v) => { if (v !== null) handleStatusChange(row._id, v); }}
        >
          <SelectTrigger className="w-28 h-8">
            <Badge variant={statusColors[row.status] as "default" | "secondary"}>
              {formatDisplayLabel(row.status, "")}
            </Badge>
          </SelectTrigger>
          <SelectContent>
            {["active", "past_due", "canceled", "expired"].map((s) => (
              <SelectItem key={s} value={s}>
                {formatDisplayLabel(s, "")}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ),
    },
    {
      header: "Period",
      cell: (row) =>
        row.currentPeriodStart && row.currentPeriodEnd
          ? `${formatDate(row.currentPeriodStart)} - ${formatDate(row.currentPeriodEnd)}`
          : "-",
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Subscriptions" description="Manage client subscriptions" />

      <div className="flex flex-wrap items-center gap-3">
        <div className="w-64">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search by client name..."
          />
        </div>
        <Select value={statusFilter} onValueChange={(v) => { if (v !== null) setStatusFilter(v); }}>
          <SelectTrigger className="w-36">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="past_due">Past Due</SelectItem>
            <SelectItem value="canceled">Canceled</SelectItem>
            <SelectItem value="expired">Expired</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {!isLoading && filtered.length === 0 && !search ? (
        <EmptyState
          icon={CreditCard}
          title="No subscriptions yet"
          description="Subscriptions will appear here when clients subscribe to meal plans."
        />
      ) : (
        <DataTable
          columns={columns}
          data={filtered}
          pagination={data?.pagination}
          onPageChange={setPage}
          isLoading={isLoading}
        />
      )}
    </div>
  );
}
