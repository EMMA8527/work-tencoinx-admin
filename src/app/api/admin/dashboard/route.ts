import { apiHandler } from "@/lib/api/handler";
import { getDashboard } from "@/lib/services/dashboard";

export const GET = apiHandler({}, async ({ admin }) => getDashboard(admin.permissions));
