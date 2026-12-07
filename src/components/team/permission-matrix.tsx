import { Check } from "lucide-react";
import type { Tone } from "@/components/design/primitives";
import {
  API_PERMISSION,
  hasPermission,
  RESOURCE_ACTIONS,
  RESOURCE_LABELS,
  type Permission,
  type Resource,
} from "@/lib/permissions";
import styles from "./team.module.css";

export function isFullAccess(permissions: readonly string[]) {
  return permissions.includes(API_PERMISSION.ALL);
}

export function roleTone(permissions: readonly string[]): Tone {
  if (isFullAccess(permissions)) return "gold";
  if (permissions.some((p) => p.startsWith("team:") && p !== API_PERMISSION.TEAM_VIEW)) return "purple";
  if (permissions.some((p) => p.endsWith(":manage") || p.endsWith(":*"))) return "blue";
  return "muted";
}

/** Every resource action, ticked when the role grants it (wildcards and implied view included). */
export function PermissionMatrix({ permissions }: { permissions: readonly string[] }) {
  return (
    <>
      {isFullAccess(permissions) ? (
        <div className={styles.lockBanner}>This role has full access to every section, including future ones.</div>
      ) : null}
      <div className={styles.permGroups}>
        {(Object.keys(RESOURCE_ACTIONS) as Resource[]).map((resource) => (
          <div key={resource} className={styles.permGroup}>
            <h4>{RESOURCE_LABELS[resource]}</h4>
            <div className={styles.permGrid}>
              {RESOURCE_ACTIONS[resource].map((action) => {
                const on = hasPermission(permissions, `${resource}:${action}` as Permission);
                return (
                  <span key={action} className={styles.permItem} data-on={on}>
                    <span className={styles.permBox}>{on ? <Check className="h-3 w-3" /> : null}</span>
                    {action}
                  </span>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
