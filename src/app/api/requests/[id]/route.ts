import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, userCanAccessOrganization } from "@/lib/auth";
import { canTransitionRequestStatus } from "@/lib/signing-state";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const request = await prisma.signatureRequest.findUnique({
    where: { id },
    include: {
      signers: { orderBy: { orderIndex: "asc" } },
      auditEvents: { orderBy: { createdAt: "desc" }, include: { signer: true } },
      template: { select: { id: true, name: true } },
      createdBy: { select: { name: true, email: true } },
    },
  });

  if (!request) {
    return NextResponse.json({ error: "Request not found" }, { status: 404 });
  }
  if (!userCanAccessOrganization(user, request.organizationId)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return NextResponse.json({ request });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const existing = await prisma.signatureRequest.findUnique({
    where: { id },
    select: { id: true, organizationId: true, status: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Request not found" }, { status: 404 });
  }
  if (!userCanAccessOrganization(user, existing.organizationId)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();

  if (body.action === "void") {
    if (!canTransitionRequestStatus(existing.status, "REJECTED")) {
      return NextResponse.json({ error: "This request can no longer be cancelled." }, { status: 409 });
    }
    const changed = await prisma.signatureRequest.updateMany({
      where: { id, status: existing.status },
      data: { status: "REJECTED" },
    });
    if (changed.count !== 1) {
      return NextResponse.json({ error: "The request changed while cancellation was in progress. Refresh and try again." }, { status: 409 });
    }
    await prisma.auditEvent.create({
      data: {
        requestId: id,
        action: "VOIDED",
        details: `Voided by ${user.name}`,
      },
    });
    const updated = await prisma.signatureRequest.findUnique({ where: { id } });
    return NextResponse.json({ request: updated });
  }

  return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const existing = await prisma.signatureRequest.findUnique({
    where: { id },
    select: { id: true, organizationId: true, status: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Request not found" }, { status: 404 });
  }
  if (!userCanAccessOrganization(user, existing.organizationId)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const membership = await prisma.membership.findUnique({
    where: { userId_organizationId: { userId: user.id, organizationId: existing.organizationId } },
    select: { role: true },
  });
  if (!membership || !["OWNER", "ADMIN"].includes(membership.role)) {
    return NextResponse.json({ error: "Only organization owners and admins can delete draft requests." }, { status: 403 });
  }
  if (existing.status !== "DRAFT") {
    return NextResponse.json({ error: "Only draft requests can be deleted. Sent and completed records must be retained." }, { status: 409 });
  }

  const deleted = await prisma.signatureRequest.deleteMany({ where: { id, status: "DRAFT" } });
  if (deleted.count !== 1) {
    return NextResponse.json({ error: "The request changed before deletion. Refresh and try again." }, { status: 409 });
  }
  return NextResponse.json({ ok: true });
}

