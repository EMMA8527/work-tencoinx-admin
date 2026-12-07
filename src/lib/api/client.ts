import { cookies, headers as nextHeaders } from "next/headers";
import { SESSION_COOKIE } from "@/lib/auth/jwt";
import { INTERNAL_SECRET_HEADER, internalSecret } from "./internal";

/**
 * Server-only client for this app's `/api/admin` routes. Pages and server actions use it
 * so that nothing outside the API layer talks to the database.
 */
export class ApiRequestError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

function apiBaseUrl() {
  const base = process.env.ADMIN_INTERNAL_URL || `http://127.0.0.1:${process.env.PORT || 3847}`;
  return `${base.replace(/\/$/, "")}/api/admin`;
}

export async function apiRequest<T>(
  path: string,
  options: {
    method?: "GET" | "POST" | "PATCH" | "DELETE";
    body?: unknown;
    query?: Record<string, string | undefined>;
  } = {},
): Promise<T> {
  const url = new URL(`${apiBaseUrl()}${path}`);
  for (const [key, value] of Object.entries(options.query ?? {})) {
    if (value) url.searchParams.set(key, value);
  }

  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const headers: Record<string, string> = { [INTERNAL_SECRET_HEADER]: internalSecret() };
  if (token) headers.Authorization = `Bearer ${token}`;

  // Forward the browser's IP and user agent so audit logs record the real client.
  const incoming = await nextHeaders();
  const clientIp = incoming.get("x-forwarded-for") ?? incoming.get("x-real-ip");
  if (clientIp) headers["x-forwarded-for"] = clientIp;
  const userAgent = incoming.get("user-agent");
  if (userAgent) headers["user-agent"] = userAgent;
  if (options.body !== undefined) headers["Content-Type"] = "application/json";

  const res = await fetch(url, {
    method: options.method ?? "GET",
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    cache: "no-store",
  });

  const payload = (await res.json().catch(() => ({}))) as { data?: T; error?: string };
  if (!res.ok) throw new ApiRequestError(res.status, payload.error || `Request failed (${res.status})`);
  return payload.data as T;
}
