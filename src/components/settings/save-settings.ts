import { toast } from "sonner";
import { updateSettingsAction } from "@/lib/actions/admin";

export async function saveSettings(body: Parameters<typeof updateSettingsAction>[0], successMessage: string) {
  const result = await updateSettingsAction(body);
  if (!result.ok) {
    toast.error(result.error);
    return false;
  }
  toast.success(successMessage);
  return true;
}
