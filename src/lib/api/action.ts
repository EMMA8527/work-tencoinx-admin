import { apiRequest, ApiRequestError } from "./client";

export type ActionResult<T = null> = { ok: true; data: T } | { ok: false; error: string };

/** Runs an API mutation from a server action and returns a serializable result for the client. */
export async function callApi<T = null>(
  path: string,
  options: Parameters<typeof apiRequest>[1],
): Promise<ActionResult<T>> {
  try {
    return { ok: true, data: await apiRequest<T>(path, options) };
  } catch (error) {
    if (error instanceof ApiRequestError) return { ok: false, error: error.message };
    console.error(`[action] ${path} failed`, error);
    return { ok: false, error: "Something went wrong" };
  }
}
