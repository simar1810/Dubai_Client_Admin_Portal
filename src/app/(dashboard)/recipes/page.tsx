"use client";

import Image from "next/image";
import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Plus, UtensilsCrossed, Grid3X3, List, ImageIcon } from "lucide-react";
import { toast } from "sonner";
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
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { RecipeCard } from "@/components/recipes/recipe-card";
import { GridSkeleton } from "@/components/shared/loading-skeleton";
import {
  useRecipes,
  useDeleteRecipe,
  useUpdateRecipe,
} from "@/hooks/queries/use-recipes";
import { useTenantStore } from "@/stores/tenant-store";
import { useFormatCurrency } from "@/hooks/use-format-currency";
import { formatDisplayLabel } from "@/lib/utils";
import type { Recipe } from "@/types/models";

export default function RecipesPage() {
  const { formatMoney } = useFormatCurrency();
  const router = useRouter();
  const tenantId = useTenantStore((s) => s.tenantId);
  const [view, setView] = useState<"grid" | "table">("grid");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const { data: recipes, isLoading } = useRecipes({ name: search || undefined });
  const deleteRecipe = useDeleteRecipe();
  const updateRecipe = useUpdateRecipe();

  const filtered = useMemo(() => {
    let list = Array.isArray(recipes) ? recipes : [];
    if (statusFilter !== "all") {
      list = list.filter((r) => r.status === statusFilter);
    }
    return list;
  }, [recipes, statusFilter]);

  async function handleDelete() {
    if (!deleteTarget) return;
    try {
      await deleteRecipe.mutateAsync(deleteTarget);
      toast.success("Recipe deleted");
      setDeleteTarget(null);
    } catch {
      toast.error("Failed to delete recipe");
    }
  }

  async function toggleStatus(recipe: Recipe) {
    const newStatus = recipe.status === "published" ? "draft" : "published";
    try {
      await updateRecipe.mutateAsync({
        menuId: recipe._id,
        status: newStatus,
      });
      toast.success(`Recipe ${newStatus}`);
    } catch {
      toast.error("Failed to update recipe");
    }
  }

  const columns: Column<Recipe>[] = [
    {
      header: " ",
      className: "w-14",
      cell: (row) => {
        const url = row.media?.[0]?.trim() ? row.media[0] : null;
        return (
          <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-md border bg-muted">
            {url ? (
              <Image
                src={url}
                alt=""
                fill
                className="object-cover"
                unoptimized
                sizes="40px"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <ImageIcon className="h-4 w-4 text-muted-foreground opacity-60" />
              </div>
            )}
          </div>
        );
      },
    },
    {
      header: "Title",
      cell: (row) => <span className="font-medium">{row.title}</span>,
    },
    {
      header: "Category",
      cell: (row) =>
        row.category ? formatDisplayLabel(row.category, "") : "—",
    },
    {
      header: "Calories",
      cell: (row) => row.nutrition?.calories ?? "-",
    },
    {
      header: "Protein",
      cell: (row) => (row.nutrition?.protein != null ? `${row.nutrition.protein}g` : "-"),
    },
    {
      header: "Cost",
      cell: (row) => (row.cost != null ? formatMoney(row.cost) : "-"),
    },
    {
      header: "Status",
      cell: (row) => (
        <Badge variant={row.status === "published" ? "default" : "secondary"}>
          {formatDisplayLabel(row.status, "")}
        </Badge>
      ),
    },
    {
      header: "Tags",
      cell: (row) => (
        <div className="flex gap-1">
          {row.tags?.slice(0, 2).map((t) => (
            <Badge key={t} variant="outline" className="text-xs">
              {formatDisplayLabel(t, "")}
            </Badge>
          ))}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Recipes"
        description={
          tenantId
            ? "From GET /api/v1/menu/list?type=recipes (X-Tenant-Id sent automatically)."
            : "Set a tenant ID at login so requests include X-Tenant-Id."
        }
        actions={
          <div className="flex gap-2">
            <div className="flex rounded-md border">
              <Button
                variant={view === "grid" ? "secondary" : "ghost"}
                size="icon"
                onClick={() => setView("grid")}
              >
                <Grid3X3 className="h-4 w-4" />
              </Button>
              <Button
                variant={view === "table" ? "secondary" : "ghost"}
                size="icon"
                onClick={() => setView("table")}
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
            <Button onClick={() => router.push("/recipes/new")}>
              <Plus className="mr-1 h-4 w-4" />
              Add Recipe
            </Button>
          </div>
        }
      />

      {!tenantId ? (
        <EmptyState
          icon={UtensilsCrossed}
          title="Tenant ID required"
          description="Enter your tenant Object ID on the login screen. Recipe list requests use the X-Tenant-Id header."
        />
      ) : (
        <>
      <div className="flex flex-wrap items-center gap-4">
        <div className="w-64">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search recipes..."
          />
        </div>
        <Select value={statusFilter} onValueChange={(v) => { if (v !== null) setStatusFilter(v); }}>
          <SelectTrigger className="w-36">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="draft">Draft</SelectItem>
            <SelectItem value="published">Published</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        view === "grid" ? (
          <GridSkeleton />
        ) : (
          <div />
        )
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={UtensilsCrossed}
          title="No recipes yet"
          description="Create your first recipe to start building meal plans."
          action={{
            label: "Add Recipe",
            onClick: () => router.push("/recipes/new"),
          }}
        />
      ) : view === "grid" ? (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((recipe) => (
            <RecipeCard
              key={recipe._id}
              recipe={recipe}
              onEdit={() => router.push(`/recipes/${recipe._id}`)}
              onDelete={() => setDeleteTarget(recipe._id)}
              onToggleStatus={() => toggleStatus(recipe)}
            />
          ))}
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={filtered}
          onRowClick={(row) => router.push(`/recipes/${row._id}`)}
        />
      )}
        </>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={() => setDeleteTarget(null)}
        title="Delete Recipe"
        description="This will permanently delete this recipe."
        confirmLabel="Delete"
        onConfirm={handleDelete}
        loading={deleteRecipe.isPending}
      />
    </div>
  );
}
