"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Users, CreditCard, CheckCircle } from "lucide-react";
import Link from "next/link";
import type { DashboardData } from "@/types/models";

interface KpiCardsProps {
  data?: DashboardData;
  isLoading: boolean;
}

const cards = [
  {
    title: "Total Clients",
    key: "users" as const,
    icon: Users,
    href: "/clients",
  },
  {
    title: "Active Subscriptions",
    key: "activeSubscriptions" as const,
    icon: CreditCard,
    href: "/subscriptions",
  },
  {
    title: "Confirmations (7d)",
    key: "confirmationsLast7Days" as const,
    icon: CheckCircle,
    href: null,
  },
];

export function KpiCards({ data, isLoading }: KpiCardsProps) {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {cards.map((card) => {
        const content = (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">
                {card.title}
              </CardTitle>
              <card.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-8 w-20" />
              ) : (
                <div className="text-2xl font-bold">
                  {data?.[card.key]?.toLocaleString() ?? 0}
                </div>
              )}
            </CardContent>
          </Card>
        );

        if (card.href) {
          return (
            <Link key={card.key} href={card.href} className="transition-opacity hover:opacity-80">
              {content}
            </Link>
          );
        }
        return <div key={card.key}>{content}</div>;
      })}
    </div>
  );
}
