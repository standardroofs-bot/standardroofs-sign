import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { canManageOrganizationForUser, organizationScopeFilter } from "@/lib/organization-access";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const template = await prisma.template.findUnique({
    where: { id, ...organizationScopeFilter(user) },
    include: { createdBy: { select: { name: true, email: true } } },
  });

  if (!template) {
    return NextResponse.json({ error: "Template not found" }, { status: 404 });
  }
  return NextResponse.json({ template });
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
  const existing = await prisma.template.findUnique({
    where: { id, ...organizationScopeFilter(user) },
    select: { id: true, organizationId: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Template not found" }, { status: 404 });
  }
  if (!canManageOrganizationForUser(user, existing.organizationId)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();

  const updated = await prisma.template.update({
    where: { id },
    data: {
      ...(body.name !== undefined ? { name: String(body.name).trim() } : {}),
      ...(body.category !== undefined ? { category: String(body.category) } : {}),
      ...(body.description !== undefined
        ? { description: String(body.description).trim() }
        : {}),
      ...(body.requirePhotoLocation !== undefined
        ? { requirePhotoLocation: Boolean(body.requirePhotoLocation) }
        : {}),
      ...(body.roles !== undefined ? { rolesJson: JSON.stringify(body.roles) } : {}),
      ...(body.fields !== undefined
        ? { fieldsJson: JSON.stringify(body.fields) }
        : {}),
    },
  });

  return NextResponse.json({ template: updated });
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
  const existing = await prisma.template.findUnique({
    where: { id, ...organizationScopeFilter(user) },
    select: { id: true, organizationId: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Template not found" }, { status: 404 });
  }
  if (!canManageOrganizationForUser(user, existing.organizationId)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await prisma.signatureRequest.updateMany({
    where: { templateId: id },
    data: { templateId: null },
  });
  await prisma.template.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}

