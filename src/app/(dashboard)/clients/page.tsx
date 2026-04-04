"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Plus, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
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
import { AddClientDialog } from "@/components/clients/add-client-dialog";
import { useClients } from "@/hooks/queries/use-clients";
import { formatDate, formatDisplayLabel, formatPhone } from "@/lib/utils";
import type { User, Role } from "@/types/models";

export default function ClientsPage() {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [dialogOpen, setDialogOpen] = useState(false);

  const { data, isLoading } = useClients(page, 20);

  const filtered = useMemo(() => {
    let list = data?.list ?? [];
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (u) =>
          u.name?.toLowerCase().includes(q) ||
          u.phone.includes(q) ||
          u.email?.toLowerCase().includes(q)
      );
    }
    if (typeFilter !== "all") {
      list = list.filter((u) => u.type === typeFilter);
    }
    if (statusFilter !== "all") {
      list = list.filter((u) => u.status === statusFilter);
    }
    return list;
  }, [data?.list, search, typeFilter, statusFilter]);

  const columns: Column<User>[] = [
    {
      header: "Name",
      cell: (row) => (
        <span className="font-medium">{row.name || "Unnamed"}</span>
      ),
    },
    {
      header: "Phone",
      cell: (row) => formatPhone(row.countryCode, row.phone),
    },
    { header: "Email", accessorKey: "email" },
    {
      header: "Type",
      cell: (row) => (
        <Badge variant={row.type === "staff" ? "default" : "secondary"}>
          {formatDisplayLabel(row.type, "")}
        </Badge>
      ),
    },
    {
      header: "Status",
      cell: (row) => (
        <Badge
          variant={row.status === "active" ? "default" : "destructive"}
        >
          {formatDisplayLabel(row.status, "")}
        </Badge>
      ),
    },
    {
      header: "Roles",
      cell: (row) =>
        (row.roles as Role[])
          ?.map((r) => (typeof r === "object" ? r.name : r))
          .join(", ") || "-",
    },
    {
      header: "Joined",
      cell: (row) => formatDate(row.createdAt),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Clients"
        description="Manage your customers and staff"
        actions={
          <Button onClick={() => setDialogOpen(true)}>
            <Plus className="mr-1 h-4 w-4" />
            Add Client
          </Button>
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        <div className="w-64">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search by name, phone, or email..."
          />
        </div>
        <Select value={typeFilter} onValueChange={(v) => { if (v !== null) setTypeFilter(v); }}>
          <SelectTrigger className="w-36">
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="customer">Customer</SelectItem>
            <SelectItem value="staff">Staff</SelectItem>
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={(v) => { if (v !== null) setStatusFilter(v); }}>
          <SelectTrigger className="w-36">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="blocked">Blocked</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {!isLoading && filtered.length === 0 && !search ? (
        <EmptyState
          icon={Users}
          title="No clients yet"
          description="Add your first client to get started."
          action={{ label: "Add Client", onClick: () => setDialogOpen(true) }}
        />
      ) : (
        <DataTable
          columns={columns}
          data={filtered}
          pagination={data?.pagination}
          onPageChange={setPage}
          isLoading={isLoading}
          onRowClick={(row) => router.push(`/clients/${row._id}`)}
        />
      )}

      <AddClientDialog open={dialogOpen} onOpenChange={setDialogOpen} />
    </div>
  );
}
