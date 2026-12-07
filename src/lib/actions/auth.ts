"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { callApi, type ActionResult } from "@/lib/api/action";
import { SESSION_COOKIE, sessionCookieOptions } from "@/lib/auth/session";

export async function requestSignInLinkAction(email: string): Promise<ActionResult<{ message: string }>> {
  return callApi("/auth/magic-link", { method: "POST", body: { email } });
}

/** Redeems the magic link through the API and, only if it checks out, stores the session. */
export async function completeSignInAction(token: string) {
  const result = await callApi<{ sessionToken: string }>("/auth/magic-link/redeem", {
    method: "POST",
    body: { token },
  });
  if (!result.ok) redirect(`/login?error=${encodeURIComponent(result.error)}`);

  (await cookies()).set(SESSION_COOKIE, result.data.sessionToken, sessionCookieOptions);
  redirect("/admin");
}

export async function logoutAction() {
  await callApi("/auth/logout", { method: "POST" });
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/login");
}
