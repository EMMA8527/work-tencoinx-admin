import { z } from "zod";
import { prisma } from "@/lib/db";
import { publicApiHandler } from "@/lib/api/handler";
import { ApiError } from "@/lib/api/errors";
import { sendSignInLink } from "@/lib/auth/magic-link";
import { checkRateLimit } from "@/lib/auth/rate-limit";

const GENERIC_MESSAGE = "If this email belongs to an active administrator, a sign-in link is on its way.";

export const POST = publicApiHandler(
  { body: z.object({ email: z.string().trim().email("Enter a valid email address") }) },
  async ({ body }) => {
    const email = body.email.toLowerCase();
    if (!checkRateLimit(email)) throw new ApiError(429, "Too many requests. Try again later.");

    const admin = await prisma.adminUser.findUnique({ where: { email } });

    // Invited admins sign in with their invite link; disabled admins get nothing.
    if (admin?.status === "ACTIVE") {
      try {
        await sendSignInLink(admin);
      } catch (error) {
        console.error("[auth] Failed to send sign-in link", error);
        throw new ApiError(502, "Could not send the sign-in email. Try again later.");
      }
    }

    return { message: GENERIC_MESSAGE };
  },
);
