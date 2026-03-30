"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Plus, Shield, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Loader2 } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { DataTable, type Column } from "@/components/shared/data-table";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import {
  useRoles,
  useAddRole,
  useUpdateRole,
  useDeleteRole,
} from "@/hooks/queries/use-roles";
import { roleSchema, type RoleInput } from "@/lib/validations/role";
import { PERMISSION_GROUPS } from "@/lib/constants";
import type { Role } from "@/types/models";

export default function RolesPage() {
  const { data: roles, isLoading } = useRoles();
  const addRole = useAddRole();
  const updateRole = useUpdateRole();
  const deleteRole = useDeleteRole();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const form = useForm<RoleInput>({
    resolver: zodResolver(roleSchema),
    defaultValues: { name: "", permissions: [] },
  });

  function openCreate() {
    form.reset({ name: "", permissions: [] });
    setEditingRole(null);
    setDialogOpen(true);
  }

  function openEdit(role: Role) {
    form.reset({ name: role.name, permissions: role.permissions });
    setEditingRole(role);
    setDialogOpen(true);
  }

  async function onSubmit(data: RoleInput) {
    try {
      if (editingRole) {
        await updateRole.mutateAsync({ roleId: editingRole._id, ...data });
        toast.success("Role updated");
      } else {
        await addRole.mutateAsync(data);
        toast.success("Role created");
      }
      setDialogOpen(false);
      form.reset();
    } catch {
      toast.error("Failed to save role");
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    try {
      await deleteRole.mutateAsync(deleteTarget);
      toast.success("Role deleted");
      setDeleteTarget(null);
    } catch {
      toast.error("Failed to delete role");
    }
  }

  function togglePermission(perm: string) {
    const current = form.getValues("permissions");
    if (current.includes(perm)) {
      form.setValue(
        "permissions",
        current.filter((p) => p !== perm)
      );
    } else {
      form.setValue("permissions", [...current, perm]);
    }
  }

  const columns: Column<Role>[] = [
    {
      header: "Name",
      cell: (row) => <span className="font-medium">{row.name}</span>,
    },
    {
      header: "Permissions",
      cell: (row) => (
        <div className="flex flex-wrap gap-1">
          {row.permissions.map((p) => (
            <Badge key={p} variant="outline" className="text-xs">
              {p}
            </Badge>
          ))}
        </div>
      ),
    },
    {
      header: "Actions",
      cell: (row) => (
        <div className="flex gap-1">
          <Button variant="ghost" size="icon" onClick={() => openEdit(row)}>
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setDeleteTarget(row._id)}
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      ),
      className: "w-24",
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Roles & Permissions"
        description="Manage staff roles and access control"
        actions={
          <Button onClick={openCreate}>
            <Plus className="mr-1 h-4 w-4" />
            Create Role
          </Button>
        }
      />

      {!isLoading && (!roles || roles.length === 0) ? (
        <EmptyState
          icon={Shield}
          title="No roles yet"
          description="Create roles to manage staff permissions."
          action={{ label: "Create Role", onClick: openCreate }}
        />
      ) : (
        <DataTable columns={columns} data={roles ?? []} isLoading={isLoading} />
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingRole ? "Edit Role" : "Create Role"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label>Role Name *</Label>
              <Input {...form.register("name")} placeholder="e.g., Manager" />
              {form.formState.errors.name && (
                <p className="text-sm text-destructive">
                  {form.formState.errors.name.message}
                </p>
              )}
            </div>
            <div className="space-y-3">
              <Label>Permissions *</Label>
              {form.formState.errors.permissions && (
                <p className="text-sm text-destructive">
                  {form.formState.errors.permissions.message}
                </p>
              )}
              {Object.entries(PERMISSION_GROUPS).map(
                ([group, permissions]) => (
                  <Card key={group}>
                    <CardHeader className="py-2 px-4">
                      <CardTitle className="text-sm">{group}</CardTitle>
                    </CardHeader>
                    <CardContent className="px-4 pb-3 pt-0">
                      <div className="space-y-2">
                        {permissions.map((perm) => (
                          <label
                            key={perm}
                            className="flex items-center gap-2 text-sm cursor-pointer"
                          >
                            <Checkbox
                              checked={form
                                .watch("permissions")
                                .includes(perm)}
                              onCheckedChange={() => togglePermission(perm)}
                            />
                            <code className="text-xs bg-muted px-1 rounded">
                              {perm}
                            </code>
                          </label>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )
              )}
            </div>
            <Button
              type="submit"
              className="w-full"
              disabled={addRole.isPending || updateRole.isPending}
            >
              {(addRole.isPending || updateRole.isPending) && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              {editingRole ? "Update Role" : "Create Role"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={() => setDeleteTarget(null)}
        title="Delete Role"
        description="This will permanently delete this role. Users with this role will lose associated permissions."
        confirmLabel="Delete"
        onConfirm={handleDelete}
        loading={deleteRole.isPending}
      />
    </div>
  );
}
