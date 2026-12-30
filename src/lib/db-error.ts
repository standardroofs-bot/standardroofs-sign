/**
 * REQ-OWN-10 / T2: Global safe Prisma / DB error sanitizer.
 * Ensures raw ORM stack traces or missing-column errors are never returned to end users.
 */
export interface SafeDbError {
  status: number;
  code: string;
  message: string;
}

export function sanitizeDbError(
  err: unknown,
  context: { route: string; orgId?: string | null; envelopeId?: string | null }
): SafeDbError {
  const errObj = err as { code?: string; message?: string; name?: string } | null;
  const prismaCode = String(errObj?.code || "");
  const rawMessage = String(errObj?.message || "");
  const errorId = `DB-${Date.now().toString(36).toUpperCase()}`;

  console.error(`[${errorId}] DB_ERROR`, {
    route: context.route,
    orgId: context.orgId || null,
    envelopeId: context.envelopeId || null,
    prismaCode: prismaCode || "UNKNOWN",
    name: errObj?.name || "Error",
    detail: rawMessage.slice(0, 400),
  });

  if (prismaCode === "P2002") {
    return {
      status: 409,
      code: "DUPLICATE_RECORD",
      message: `A record with these details already exists. (Ref: ${errorId})`,
    };
  }
  if (prismaCode === "P2025") {
    return {
      status: 404,
      code: "RECORD_NOT_FOUND",
      message: `The requested record could not be found. (Ref: ${errorId})`,
    };
  }
  if (prismaCode === "P2003") {
    return {
      status: 400,
      code: "INVALID_REFERENCE",
      message: `A linked record is missing or invalid. Please refresh and try again. (Ref: ${errorId})`,
    };
  }
  if (prismaCode === "P2022" || prismaCode === "P2021") {
    return {
      status: 503,
      code: "SCHEMA_SYNC_REQUIRED",
      message: `We're applying a quick system update. Please retry in a moment. (Ref: ${errorId})`,
    };
  }
  if (prismaCode.startsWith("P10") || rawMessage.toLowerCase().includes("can't reach database")) {
    return {
      status: 503,
      code: "DATABASE_UNAVAILABLE",
      message: `Service is temporarily busy. Please try again in a few seconds. (Ref: ${errorId})`,
    };
  }

  return {
    status: 500,
    code: "INTERNAL_ERROR",
    message: `Something went wrong while processing your request. Please try again. (Ref: ${errorId})`,
  };
}
