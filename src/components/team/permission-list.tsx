import { Badge } from "@/components/ui/badge";
import {
  API_PERMISSION,
  hasPermission,
  RESOURCE_ACTIONS,
  RESOURCE_LABELS,
  type Permission,
  type Resource,
} from "@/lib/permissions";

export function PermissionList({ permissions }: { permissions: string[] }) {
  if (permissions.includes(API_PERMISSION.ALL)) {
    return <Badge variant="success">Full access to every section</Badge>;
  }

  return (
    <div className="space-y-2">
      {(Object.keys(RESOURCE_ACTIONS) as Resource[]).map((resource) => {
        const granted = RESOURCE_ACTIONS[resource].filter((action) =>
          hasPermission(permissions, `${resource}:${action}` as Permission),
        );
        return (
          <div key={resource} className="flex items-center justify-between gap-3 rounded-lg bg-muted/50 px-3 py-2">
            <p className="text-sm font-medium">{RESOURCE_LABELS[resource]}</p>
            <div className="flex flex-wrap justify-end gap-1">
              {granted.length === 0 ? (
                <Badge variant="secondary">No access</Badge>
              ) : (
                granted.map((action) => (
                  <Badge key={action} variant={action === "view" ? "info" : "default"}>
                    {action}
                  </Badge>
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
