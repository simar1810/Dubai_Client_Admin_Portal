"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  UtensilsCrossed,
  CalendarDays,
  CreditCard,
  Dumbbell,
  Activity,
  Bell,
  FileText,
  BarChart3,
  Settings,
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
  {
    label: "Fitness",
    items: [
      { title: "Workouts", href: "/workouts", icon: Dumbbell },
      { title: "Exercises", href: "/exercises", icon: Activity },
    ],
  },
  {
    label: "Operations",
    items: [
      { title: "Notifications", href: "/notifications", icon: Bell },
      { title: "Logs", href: "/logs", icon: FileText },
      { title: "Reports", href: "/reports", icon: BarChart3 },
    ],
  },
  {
    label: "Configuration",
    items: [
      { title: "Settings", href: "/settings", icon: Settings },
      { title: "Roles", href: "/settings/roles", icon: Shield },
    ],
  },
];

export function AppSidebar() {
  const pathname = usePathname();

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  }

  return (
    <Sidebar>
      <SidebarHeader className="border-b px-6 py-4">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <UtensilsCrossed className="h-5 w-5" />
          <span>NutriChef</span>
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
