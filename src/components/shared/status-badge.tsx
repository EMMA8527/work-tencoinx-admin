import { Badge } from "@/components/ui/badge";

const MAP: Record<string, { label: string; variant: "default" | "success" | "warning" | "danger" | "secondary" | "info" }> = {
  active: { label: "Active", variant: "success" },
  enabled: { label: "Enabled", variant: "success" },
  completed: { label: "Completed", variant: "success" },
  complete: { label: "Completed", variant: "success" },
  confirmed: { label: "Confirmed", variant: "success" },
  success: { label: "Successful", variant: "success" },
  successful: { label: "Successful", variant: "success" },
  invited: { label: "Invited", variant: "info" },
  on: { label: "On", variant: "warning" },
  off: { label: "Off", variant: "secondary" },
  disabled: { label: "Disabled", variant: "danger" },
  paid: { label: "Paid", variant: "success" },
  approved: { label: "Approved", variant: "success" },
  verified: { label: "Verified", variant: "success" },
  connected: { label: "Connected", variant: "success" },
  healthy: { label: "Healthy", variant: "success" },
  resolved: { label: "Resolved", variant: "success" },
  pending: { label: "Pending", variant: "warning" },
  pending_review: { label: "Pending review", variant: "warning" },
  processing: { label: "Processing", variant: "info" },
  initiated: { label: "Initiated", variant: "info" },
  assigned: { label: "Assigned", variant: "info" },
  in_progress: { label: "In progress", variant: "info" },
  frozen: { label: "Frozen", variant: "warning" },
  restricted: { label: "Restricted", variant: "warning" },
  expired: { label: "Expired", variant: "warning" },
  stale: { label: "Stale", variant: "warning" },
  degraded: { label: "Degraded", variant: "warning" },
  failed: { label: "Failed", variant: "danger" },
  failure: { label: "Failed", variant: "danger" },
  denied: { label: "Denied", variant: "danger" },
  rejected: { label: "Rejected", variant: "danger" },
  suspended: { label: "Suspended", variant: "danger" },
  terminated: { label: "Terminated", variant: "danger" },
  cancelled: { label: "Cancelled", variant: "secondary" },
  closed: { label: "Closed", variant: "secondary" },
  under_review: { label: "Under review", variant: "warning" },
  under_investigation: { label: "Under investigation", variant: "danger" },
  escalated: { label: "Escalated", variant: "danger" },
  critical: { label: "Critical", variant: "danger" },
  high: { label: "High", variant: "danger" },
  medium: { label: "Medium", variant: "warning" },
  low: { label: "Low", variant: "secondary" },
  unverified: { label: "Unverified", variant: "secondary" },
  unconfigured: { label: "Unconfigured", variant: "secondary" },
  unknown: { label: "Unknown", variant: "secondary" },
  draft: { label: "Draft", variant: "secondary" },
  open: { label: "Open", variant: "info" },
  investigating: { label: "Investigating", variant: "warning" },
  waiting_customer: { label: "Waiting customer", variant: "warning" },
  info_requested: { label: "Info requested", variant: "warning" },
  reversed: { label: "Reversed", variant: "secondary" },
  requested: { label: "Requested", variant: "info" },
  awaiting_shareholders: { label: "Awaiting shareholders", variant: "warning" },
  paid_out: { label: "Paid out", variant: "success" },
  cancelled_by_requester: { label: "Cancelled", variant: "secondary" },
};

export function statusMeta(status: string) {
  return MAP[status] ?? { label: status.replaceAll("_", " "), variant: "secondary" as const };
}

export function StatusBadge({ status }: { status: string }) {
  const mapped = statusMeta(status);
  return <Badge variant={mapped.variant}>{mapped.label}</Badge>;
}
