import { NextRequest, NextResponse } from "next/server";
import type { ZodType } from "zod";
import type { Prisma } from "@prisma/client";
import { hasPermission, type Permission } from "@/lib/permissions";
import { isObjectId } from "@/lib/ids";
import { authenticateRequest, type AuthenticatedAdmin } from "./auth";
import { recordAdminAudit } from "./audit";
import { ApiError } from "./errors";
import { isInternalRequest } from "./internal";

type RouteContext = { params: Promise<Record<string, string>> };

interface HandlerContext<TBody, TQuery> {
  req: NextRequest;
  body: TBody;
  query: TQuery;
  params: Record<string, string>;
}

type AuthedContext<TBody, TQuery> = HandlerContext<TBody, TQuery> & { admin: AuthenticatedAdmin };

interface HandlerOptions<TBody, TQuery> {
  body?: ZodType<TBody>;
  query?: ZodType<TQuery>;
}

/** Declares how a mutation is written to the admin audit log. Reads are never audited. */
export interface AuditOptions<TBody, TQuery> {
  action: string | ((ctx: AuthedContext<TBody, TQuery>) => string);
  resource: string;
  resourceId?: (ctx: AuthedContext<TBody, TQuery>, data: unknown) => string | null | undefined;
  describe?: (ctx: AuthedContext<TBody, TQuery>, data: unknown) => string;
  metadata?: (ctx: AuthedContext<TBody, TQuery>) => Prisma.InputJsonValue | undefined;
}

/**
 * Route middleware for `/api/admin/*`. Runs, in order: internal-request check,
 * input validation, authentication, permission check, the handler, then audit logging.
 * Responses are `{ data }` on success and `{ error }` on failure.
 */
export function apiHandler<TBody = undefined, TQuery = undefined>(
  options: HandlerOptions<TBody, TQuery> & { permission?: Permission; audit?: AuditOptions<TBody, TQuery> },
  handler: (ctx: AuthedContext<TBody, TQuery>) => Promise<unknown>,
) {
  return run<TBody, TQuery>(options, async (base) => {
    const ctx = { ...base, admin: await authenticateRequest(base.req) };
    const { audit } = options;

    try {
      if (options.permission && !hasPermission(ctx.admin.permissions, options.permission)) {
        throw ApiError.forbidden();
      }
      const data = await handler(ctx);
      if (audit) {
        await recordAdminAudit(ctx.req, {
          admin: ctx.admin,
          action: typeof audit.action === "function" ? audit.action(ctx) : audit.action,
          resource: audit.resource,
          resourceId: audit.resourceId?.(ctx, data) ?? ctx.params.id,
          description: audit.describe?.(ctx, data),
          result: "success",
          metadata: audit.metadata?.(ctx),
        });
      }
      return data;
    } catch (error) {
      if (audit && error instanceof ApiError) {
        await recordAdminAudit(ctx.req, {
          admin: ctx.admin,
          action: typeof audit.action === "function" ? audit.action(ctx) : audit.action,
          resource: audit.resource,
          resourceId: ctx.params.id,
          description: error.message,
          result: error.status === 403 ? "denied" : "failure",
          metadata: audit.metadata?.(ctx),
        });
      }
      throw error;
    }
  });
}

/** Same pipeline without authentication — only for the sign-in endpoints. */
export function publicApiHandler<TBody = undefined, TQuery = undefined>(
  options: HandlerOptions<TBody, TQuery>,
  handler: (ctx: HandlerContext<TBody, TQuery>) => Promise<unknown>,
) {
  return run<TBody, TQuery>(options, handler);
}

function run<TBody, TQuery>(
  options: HandlerOptions<TBody, TQuery>,
  handler: (ctx: HandlerContext<TBody, TQuery>) => Promise<unknown>,
) {
  return async (req: NextRequest, context: RouteContext) => {
    try {
      if (!isInternalRequest(req.headers)) throw ApiError.notFound();

      const body = options.body ? validate(options.body, await req.json().catch(() => undefined)) : (undefined as TBody);
      const query = options.query
        ? validate(options.query, Object.fromEntries(req.nextUrl.searchParams))
        : (undefined as TQuery);
      const params = context?.params ? await context.params : {};

      const data = await handler({ req, body, query, params });
      return NextResponse.json({ data: data ?? null });
    } catch (error) {
      if (error instanceof ApiError) {
        return NextResponse.json({ error: error.message }, { status: error.status });
      }
      console.error(`[api] ${req.method} ${req.nextUrl.pathname} failed`, error);
      return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
    }
  };
}

function validate<T>(schema: ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (!result.success) throw ApiError.badRequest(result.error.issues[0]?.message || "Invalid request");
  return result.data;
}

/** Reads a MongoDB id route param, responding 404 for malformed ids. */
export function objectIdParam(params: Record<string, string>, name = "id") {
  const value = params[name];
  if (!value || !isObjectId(value)) throw ApiError.notFound();
  return value;
}
