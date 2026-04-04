"use client";

import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Pencil, Trash2, Eye, EyeOff } from "lucide-react";
import { useFormatCurrency } from "@/hooks/use-format-currency";
import { formatDisplayLabel } from "@/lib/utils";
import type { Recipe } from "@/types/models";

interface RecipeCardProps {
  recipe: Recipe;
  onEdit: () => void;
  onDelete: () => void;
  onToggleStatus: () => void;
}

export function RecipeCard({
  recipe,
  onEdit,
  onDelete,
  onToggleStatus,
}: RecipeCardProps) {
  const { formatMoney } = useFormatCurrency();

  return (
    <Card className="flex flex-col">
      <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0 pb-3">
        <div className="min-w-0 space-y-2">
          <CardTitle className="text-base leading-snug line-clamp-2">
            {recipe.title}
          </CardTitle>
          {recipe.category && (
            <Badge variant="outline" className="text-xs">
              {formatDisplayLabel(recipe.category, "")}
            </Badge>
          )}
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="h-8 w-8" />}>
            <MoreHorizontal className="h-4 w-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={onEdit}>
              <Pencil className="mr-2 h-4 w-4" />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onToggleStatus}>
              {recipe.status === "published" ? (
                <>
                  <EyeOff className="mr-2 h-4 w-4" />
                  Unpublish
                </>
              ) : (
                <>
                  <Eye className="mr-2 h-4 w-4" />
                  Publish
                </>
              )}
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={onDelete}
              className="text-destructive focus:text-destructive"
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>
      <CardContent className="flex-1 pb-2">
        <div className="grid grid-cols-2 gap-x-4 gap-y-3">
          {recipe.nutrition?.calories != null && (
            <div className="space-y-0.5">
              <p className="text-xs text-muted-foreground">Calories</p>
              <p className="text-sm font-medium tabular-nums">
                {recipe.nutrition.calories}
              </p>
            </div>
          )}
          {recipe.nutrition?.protein != null && (
            <div className="space-y-0.5">
              <p className="text-xs text-muted-foreground">Protein</p>
              <p className="text-sm font-medium tabular-nums">
                {recipe.nutrition.protein}g
              </p>
            </div>
          )}
          {recipe.cost != null && (
            <div className="space-y-0.5">
              <p className="text-xs text-muted-foreground">Cost</p>
              <p className="text-sm font-medium tabular-nums">
                {formatMoney(recipe.cost)}
              </p>
            </div>
          )}
          {recipe.prepTime != null && (
            <div className="space-y-0.5">
              <p className="text-xs text-muted-foreground">Prep</p>
              <p className="text-sm font-medium tabular-nums">
                {recipe.prepTime}m
              </p>
            </div>
          )}
        </div>
      </CardContent>
      <CardFooter className="border-border/50 bg-muted/25 px-4 py-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge
            variant={recipe.status === "published" ? "default" : "secondary"}
          >
            {formatDisplayLabel(recipe.status, "")}
          </Badge>
          {recipe.tags?.slice(0, 2).map((tag) => (
            <Badge key={tag} variant="outline" className="text-xs">
              {formatDisplayLabel(tag, "")}
            </Badge>
          ))}
        </div>
      </CardFooter>
    </Card>
  );
}
