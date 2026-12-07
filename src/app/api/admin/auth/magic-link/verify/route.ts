import { z } from "zod";
import { publicApiHandler } from "@/lib/api/handler";
import { ApiError } from "@/lib/api/errors";
import { checkMagicLink } from "@/lib/auth/verify-magic-link";

/** Validates a magic-link JWT without using it, so the page can greet the admin. */
export const POST = publicApiHandler({ body: z.object({ token: z.string().min(1) }) }, async ({ body }) => {
  const result = await checkMagicLink(body.token);
  if (!result.ok) throw ApiError.badRequest(result.error);
  return { name: result.admin.name, email: result.admin.email, status: result.admin.status };
});
