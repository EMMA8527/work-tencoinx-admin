import { notFound, redirect } from "next/navigation";
import { apiRequest, ApiRequestError } from "./client";

/** Loads page data from the API, turning auth and lookup errors into navigation. */
export async function loadPageData<T>(path: string, query?: Record<string, string | undefined>): Promise<T> {
  try {
    return await apiRequest<T>(path, { query });
  } catch (error) {
    if (error instanceof ApiRequestError) {
      if (error.status === 401) redirect("/logout");
      if (error.status === 403) redirect("/admin?forbidden=1");
      if (error.status === 404) notFound();
    }
    throw error;
  }
}
