import { API_PERMISSION, type Permission } from "@/lib/permissions";
import {
  Activity,
  ArrowLeftRight,
  BarChart3,
  Code2,
  Coins,
  Gauge,
  Globe2,
  LayoutDashboard,
  ScrollText,
  ShieldCheck,
  Smartphone,
  TrendingUp,
  Users,
  UsersRound,
  Network,
} from "lucide-react";

export type NavItem = {
  label: string;
  href: string;
  icon: typeof LayoutDashboard;
  /** Omit for pages every signed-in admin can open. */
  permission?: Permission;
};

export type NavSection = {
  title: string;
  items: NavItem[];
};

export const NAV_SECTIONS: NavSection[] = [
  {
    title: "Overview",
    items: [
      { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
      { label: "Reports", href: "/admin/reports", icon: BarChart3, permission: API_PERMISSION.CUSTOMERS_VIEW },
    ],
  },
  {
    title: "Customers",
    items: [
      { label: "All Customers", href: "/admin/customers", icon: Users, permission: API_PERMISSION.CUSTOMERS_VIEW },
      { label: "Customer Activity", href: "/admin/customer-activity", icon: Activity, permission: API_PERMISSION.CUSTOMERS_VIEW },
      { label: "Transactions", href: "/admin/transactions", icon: ArrowLeftRight, permission: API_PERMISSION.CUSTOMERS_VIEW },
    ],
  },
  {
    title: "Platform",
    items: [
      { label: "Tradeable Assets", href: "/admin/tradeable-assets", icon: Coins, permission: API_PERMISSION.SETTINGS_VIEW },
      { label: "Exchange Rates", href: "/admin/exchange-rates", icon: Globe2, permission: API_PERMISSION.SETTINGS_VIEW },
      { label: "Market Prices", href: "/admin/market-prices", icon: TrendingUp, permission: API_PERMISSION.SETTINGS_VIEW },
      { label: "Settings", href: "/admin/settings", icon: Gauge, permission: API_PERMISSION.SETTINGS_VIEW },
      { label: "Integrations", href: "/admin/integrations", icon: Code2, permission: API_PERMISSION.DEVELOPER_VIEW },
    ],
  },
  {
    title: "Mobile",
    items: [
      {
        label: "Platform Controls",
        href: "/admin/mobile/platform-controls",
        icon: Smartphone,
        permission: API_PERMISSION.SETTINGS_VIEW,
      },
    ],
  },
  {
    title: "Team & Access",
    items: [
      { label: "Team", href: "/admin/team", icon: UsersRound, permission: API_PERMISSION.TEAM_VIEW },
      { label: "Roles", href: "/admin/roles", icon: ShieldCheck, permission: API_PERMISSION.TEAM_VIEW },
      { label: "Audit Logs", href: "/admin/audit-logs", icon: ScrollText, permission: API_PERMISSION.TEAM_VIEW },
    ],
  },
];
