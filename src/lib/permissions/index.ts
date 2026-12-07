/**
 * Role permissions are stored on `AdminRole.permissions` as "<resource>:<action>".
 * "<resource>:*" grants every action on a resource and "*" grants everything.
 * Holding any action on a resource also grants its view permission.
 */
export const API_PERMISSION = {
  ALL: "*",

  CUSTOMERS_VIEW: "customers:view",
  CUSTOMERS_MANAGE: "customers:manage",
  CUSTOMERS_ALL: "customers:*",

  TEAM_VIEW: "team:view",
  TEAM_MANAGE: "team:manage",
  TEAM_INVITE: "team:invite",
  TEAM_ALL: "team:*",

  SETTINGS_VIEW: "settings:view",
  SETTINGS_MANAGE: "settings:manage",
  SETTINGS_ALL: "settings:*",

  DEVELOPER_VIEW: "developer:view",
  DEVELOPER_MANAGE: "developer:manage",
  DEVELOPER_ALL: "developer:*",
} as const;

export type ApiPermission = (typeof API_PERMISSION)[keyof typeof API_PERMISSION];

/** A concrete action a page or route can require (wildcards are only granted, never required). */
export type Permission = Exclude<ApiPermission, "*" | `${string}:*`>;

export const RESOURCE_ACTIONS = {
  customers: ["view", "manage"],
  team: ["view", "manage", "invite"],
  settings: ["view", "manage"],
  developer: ["view", "manage"],
} as const;

export type Resource = keyof typeof RESOURCE_ACTIONS;

export const RESOURCE_LABELS: Record<Resource, string> = {
  customers: "Customers",
  team: "Team",
  settings: "Settings",
  developer: "Developer",
};

/** Default roles created by the seed script. */
export const ADMIN_ROLES = {
  superAdmin: {
    name: "Super Admin",
    description: "Full access to every section",
    permissions: [API_PERMISSION.ALL],
  },
  admin: {
    name: "Admin",
    description: "Manages customers and settings, invites team members, views API settings",
    permissions: [
      API_PERMISSION.CUSTOMERS_ALL,
      API_PERMISSION.TEAM_VIEW,
      API_PERMISSION.TEAM_INVITE,
      API_PERMISSION.SETTINGS_ALL,
      API_PERMISSION.DEVELOPER_VIEW,
    ],
  },
  operator: {
    name: "Operator",
    description: "Views customers, transactions and platform settings",
    permissions: [API_PERMISSION.CUSTOMERS_VIEW, API_PERMISSION.SETTINGS_VIEW],
  },
} satisfies Record<string, { name: string; description: string; permissions: ApiPermission[] }>;

export function hasPermission(granted: readonly string[], required: Permission): boolean {
  if (granted.includes(API_PERMISSION.ALL)) return true;

  const [resource, action] = required.split(":") as [Resource, string];
  if (granted.includes(`${resource}:*`) || granted.includes(required)) return true;

  if (action === "view") {
    return RESOURCE_ACTIONS[resource].some((a) => granted.includes(`${resource}:${a}`));
  }

  return false;
}

export function isValidPermission(value: string): value is ApiPermission {
  return (Object.values(API_PERMISSION) as string[]).includes(value);
}
