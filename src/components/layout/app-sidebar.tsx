"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  UtensilsCrossed,
  CalendarDays,
  CreditCard,
  Bell,
  FileText,
  BarChart3,
  Shield,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { useTenantStore } from "@/stores/tenant-store";
import { NavUser } from "./nav-user";

const navGroups = [
  {
    label: "Overview",
    items: [
      { title: "Dashboard", href: "/", icon: LayoutDashboard },
    ],
  },
  {
    label: "Management",
    items: [
      { title: "Clients", href: "/clients", icon: Users },
      { title: "Recipes", href: "/recipes", icon: UtensilsCrossed },
      { title: "Meal Plans", href: "/meal-plans", icon: CalendarDays },
      { title: "Subscriptions", href: "/subscriptions", icon: CreditCard },
    ],
  },
  // {
  //   label: "Fitness",
  //   items: [
  //     { title: "Workouts", href: "/workouts", icon: Dumbbell },
  //     { title: "Exercises", href: "/exercises", icon: Activity },
  //   ],
  // },
  {
    label: "Operations",
    items: [
      { title: "Notifications", href: "/notifications", icon: Bell },
      { title: "Logs", href: "/logs", icon: FileText },
      { title: "Reports", href: "/reports", icon: BarChart3 },
    ],
  },
  // {
  //   label: "Configuration",
  //   items: [
  //     { title: "Roles", href: "/settings/roles", icon: Shield },
  //   ],
  // },
];

export function AppSidebar() {
  const pathname = usePathname();
  const tenantName = useTenantStore((s) => s.tenantName);
  const tenantBrand = useTenantStore((s) => s.tenantBrand);

  const displayName = tenantName?.trim() || "NutriChef";

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  }

  return (
    <Sidebar>
      <SidebarHeader className="border-b px-6 py-4">
        <Link href="/" className="flex flex-col gap-0.5">
          <span className="flex items-center gap-2 font-semibold">
            <UtensilsCrossed className="h-5 w-5 shrink-0" />
            <span className="truncate">{displayName}</span>
          </span>
          {tenantBrand ? (
            <span className="pl-7 text-xs text-muted-foreground">
              Powered by WellnessZ
            </span>
          ) : null}
        </Link>
      </SidebarHeader>
      <SidebarContent>
        {navGroups.map((group) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
            <SidebarMenu>
              {group.items.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton render={<Link href={item.href} />} isActive={isActive(item.href)}>
                    <item.icon className="h-4 w-4" />
                    <span>{item.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarFooter>
        <NavUser />
      </SidebarFooter>
    </Sidebar>
  );
}
