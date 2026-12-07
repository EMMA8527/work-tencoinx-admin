import { describe, expect, it } from "vitest";
import { ADMIN_ROLES, API_PERMISSION, hasPermission, isValidPermission } from "./index";

describe("hasPermission", () => {
  it("grants everything with ALL", () => {
    expect(hasPermission([API_PERMISSION.ALL], API_PERMISSION.TEAM_INVITE)).toBe(true);
    expect(hasPermission([API_PERMISSION.ALL], API_PERMISSION.DEVELOPER_MANAGE)).toBe(true);
  });

  it("grants every action on a resource with a resource wildcard", () => {
    expect(hasPermission([API_PERMISSION.CUSTOMERS_ALL], API_PERMISSION.CUSTOMERS_MANAGE)).toBe(true);
    expect(hasPermission([API_PERMISSION.CUSTOMERS_ALL], API_PERMISSION.TEAM_VIEW)).toBe(false);
  });

  it("treats any action on a resource as view access", () => {
    expect(hasPermission([API_PERMISSION.TEAM_INVITE], API_PERMISSION.TEAM_VIEW)).toBe(true);
    expect(hasPermission([API_PERMISSION.SETTINGS_MANAGE], API_PERMISSION.SETTINGS_VIEW)).toBe(true);
  });

  it("does not let view or manage imply other actions", () => {
    expect(hasPermission([API_PERMISSION.CUSTOMERS_VIEW], API_PERMISSION.CUSTOMERS_MANAGE)).toBe(false);
    expect(hasPermission([API_PERMISSION.TEAM_MANAGE], API_PERMISSION.TEAM_INVITE)).toBe(false);
    expect(hasPermission([], API_PERMISSION.CUSTOMERS_VIEW)).toBe(false);
  });
});

describe("ADMIN_ROLES", () => {
  it("gives the operator read-only access", () => {
    const { permissions } = ADMIN_ROLES.operator;
    expect(hasPermission(permissions, API_PERMISSION.CUSTOMERS_VIEW)).toBe(true);
    expect(hasPermission(permissions, API_PERMISSION.CUSTOMERS_MANAGE)).toBe(false);
    expect(hasPermission(permissions, API_PERMISSION.TEAM_VIEW)).toBe(false);
  });

  it("lets admins invite but not disable team members", () => {
    const { permissions } = ADMIN_ROLES.admin;
    expect(hasPermission(permissions, API_PERMISSION.TEAM_INVITE)).toBe(true);
    expect(hasPermission(permissions, API_PERMISSION.TEAM_MANAGE)).toBe(false);
    expect(hasPermission(permissions, API_PERMISSION.DEVELOPER_MANAGE)).toBe(false);
  });
});

describe("isValidPermission", () => {
  it("accepts API_PERMISSION values only", () => {
    expect(isValidPermission("*")).toBe(true);
    expect(isValidPermission("team:invite")).toBe(true);
    expect(isValidPermission("developer:*")).toBe(true);
    expect(isValidPermission("customers:invite")).toBe(false);
    expect(isValidPermission("wallets:view")).toBe(false);
  });
});
