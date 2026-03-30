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
import { formatCurrency } from "@/lib/utils";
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
  return (
    <Card className="flex flex-col">
      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
        <div className="space-y-1">
          <CardTitle className="text-base line-clamp-1">
            {recipe.title}
          </CardTitle>
          {recipe.category && (
            <Badge variant="outline" className="text-xs">
              {recipe.category}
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
      <CardContent className="flex-1">
        <div className="grid grid-cols-2 gap-2 text-sm">
          {recipe.nutrition?.calories != null && (
            <div>
              <span className="text-muted-foreground">Calories:</span>{" "}
              {recipe.nutrition.calories}
            </div>
          )}
          {recipe.nutrition?.protein != null && (
            <div>
              <span className="text-muted-foreground">Protein:</span>{" "}
              {recipe.nutrition.protein}g
            </div>
          )}
          {recipe.cost != null && (
            <div>
              <span className="text-muted-foreground">Cost:</span>{" "}
              {formatCurrency(recipe.cost)}
            </div>
          )}
          {recipe.prepTime != null && (
            <div>
              <span className="text-muted-foreground">Prep:</span>{" "}
              {recipe.prepTime}m
            </div>
          )}
        </div>
      </CardContent>
      <CardFooter className="pt-0">
        <div className="flex items-center gap-2">
          <Badge
            variant={recipe.status === "published" ? "default" : "secondary"}
          >
            {recipe.status}
          </Badge>
          {recipe.tags?.slice(0, 2).map((tag) => (
            <Badge key={tag} variant="outline" className="text-xs">
              {tag}
            </Badge>
          ))}
        </div>
      </CardFooter>
    </Card>
  );
}
