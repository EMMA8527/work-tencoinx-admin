import { apiHandler } from "@/lib/api/handler";

export const GET = apiHandler({}, async ({ admin }) => admin);
