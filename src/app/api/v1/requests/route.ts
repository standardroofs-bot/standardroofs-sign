import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { authenticateApiKey, dispatchOrgWebhook } from "@/lib/integrations-crypto";

export async function GET(req: Request) {
  const auth = await authenticateApiKey(req);
  if (!auth) {
    return NextResponse.json(
      { error: "Unauthorized. Provide a valid Authorization: Bearer <api_key> header." },
      { status: 401 }
    );
  }

  const requests = await prisma.signatureRequest.findMany({
    where: { organizationId: auth.organizationId },
    orderBy: { createdAt: "desc" },
    take: 50,
    select: {
      id: true,
      title: true,
      projectName: true,
      category: true,
      status: true,
      createdAt: true,
      completedAt: true,
      originalHash: true,
      signedHash: true,
      signers: {
        orderBy: { orderIndex: "asc" },
        select: { id: true, name: true, email: true, phone: true, role: true, status: true, signedAt: true },
      },
    },
  });

  return NextResponse.json({ requests });
}

export async function POST(req: Request) {
  const auth = await authenticateApiKey(req);
  if (!auth) {
    return NextResponse.json(
      { error: "Unauthorized. Provide a valid Authorization: Bearer <api_key> header." },
      { status: 401 }
    );
  }

  const body = await req.json().catch(() => ({}));
  const title = String(body.title || "").trim();
  const templateId = body.templateId ? String(body.templateId).trim() : null;
  const projectName = String(body.projectName || "").trim();
  const message = String(body.message || "").trim();
  const signersInput: Array<{
    name?: string;
    email?: string;
    phone?: string;
    role?: string;
  }> = Array.isArray(body.signers) ? body.signers : [];

  if (!title) {
    return NextResponse.json({ error: "title is required." }, { status: 400 });
  }
  if (signersInput.length === 0) {
    return NextResponse.json({ error: "At least one signer is required in signers[]." }, { status: 400 });
  }

  // Must use an existing template owned by this organization for v1 API creation
  const template = templateId
    ? await prisma.template.findFirst({
        where: { id: templateId, organizationId: auth.organizationId },
      })
    : await prisma.template.findFirst({
        where: { organizationId: auth.organizationId },
        orderBy: { createdAt: "desc" },
      });

  if (!template) {
    return NextResponse.json(
      {
        error:
          "No template found in this workspace. Pass a valid templateId or create a template in the dashboard first.",
      },
      { status: 400 }
    );
  }

  const ownerMembership = await prisma.membership.findFirst({
    where: { organizationId: auth.organizationId },
    orderBy: { createdAt: "asc" },
    select: { userId: true },
  });
  if (!ownerMembership) {
    return NextResponse.json({ error: "Workspace owner not found." }, { status: 400 });
  }

  const created = await prisma.signatureRequest.create({
    data: {
      organizationId: auth.organizationId,
      createdById: ownerMembership.userId,
      templateId: template.id,
      title,
      projectName,
      category: template.category,
      message,
      status: "SENT",
      originalPdfPath: template.pdfPath,
      fileSizeBytes: template.fileSizeBytes,
      originalHash: template.originalHash,
      fieldsJson: template.fieldsJson,
      signers: {
        create: signersInput.map((s, idx) => ({
          name: String(s.name || `Signer ${idx + 1}`).trim(),
          email: String(s.email || "").trim().toLowerCase(),
          phone: String(s.phone || "").trim(),
          role: String(s.role || "SIGNER").trim(),
          orderIndex: idx,
          token: crypto.randomBytes(24).toString("hex"),
          status: idx === 0 ? "PENDING" : "WAITING",
        })),
      },
    },
    include: {
      signers: {
        orderBy: { orderIndex: "asc" },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          role: true,
          status: true,
          token: true,
        },
      },
    },
  });

  await dispatchOrgWebhook(auth.organizationId, "document.sent", {
    requestId: created.id,
    title: created.title,
    status: created.status,
  });

  return NextResponse.json(
    {
      id: created.id,
      title: created.title,
      status: created.status,
      signers: created.signers.map((s) => ({
        id: s.id,
        name: s.name,
        email: s.email,
        phone: s.phone,
        role: s.role,
        status: s.status,
        signUrl: `/sign/${s.token}`,
      })),
    },
    { status: 201 }
  );
}
