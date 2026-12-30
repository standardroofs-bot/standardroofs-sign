import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const DEFAULT_AGREEMENT_TYPES = [
  { name: "NDA", slug: "nda", description: "Non-disclosure & confidentiality agreements" },
  { name: "Employment Contract", slug: "employment-contract", description: "Offer letters & HR agreements" },
  { name: "Sales Agreement", slug: "sales-agreement", description: "Customer proposals, quotes & sales orders" },
  { name: "Vendor Agreement", slug: "vendor-agreement", description: "Supplier contracts & purchase terms" },
  { name: "Lease / Rental", slug: "lease-rental", description: "Property leases & rental agreements" },
  { name: "Service Agreement", slug: "service-agreement", description: "MSAs, SOWs & consulting contracts" },
];

function slugify(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 48) || "custom-type"
  );
}

async function ensureDefaults(organizationId: string) {
  const count = await prisma.agreementType.count({ where: { organizationId } });
  if (count > 0) return;
  await prisma.agreementType.createMany({
    data: DEFAULT_AGREEMENT_TYPES.map((d) => ({
      organizationId,
      name: d.name,
      slug: d.slug,
      description: d.description,
      isDefault: true,
      isActive: true,
    })),
  });
}

export async function GET() {
  const user = await getSessionUser();
  if (!user || !user.activeOrg) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  await ensureDefaults(user.activeOrg.id);
  const types = await prisma.agreementType.findMany({
    where: { organizationId: user.activeOrg.id },
    orderBy: [{ isDefault: "desc" }, { createdAt: "asc" }],
  });
  return NextResponse.json({ types });
}

function canMutate(role?: string | null, globalRole?: string | null) {
  return (
    String(globalRole || "").toUpperCase() === "SUPER_ADMIN" ||
    ["OWNER", "ADMIN"].includes(String(role || "").toUpperCase())
  );
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user || !user.activeOrg) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!canMutate(user.activeOrgRole, user.role)) {
    return NextResponse.json({ error: "Only workspace owners and admins can add agreement types." }, { status: 403 });
  }
  const body = await req.json().catch(() => ({}));
  const name = String(body.name || "").trim().slice(0, 60);
  const description = String(body.description || "").trim().slice(0, 180);
  if (!name) {
    return NextResponse.json({ error: "Agreement type name is required." }, { status: 400 });
  }
  const slug = slugify(name);
  const existing = await prisma.agreementType.findUnique({
    where: { organizationId_slug: { organizationId: user.activeOrg.id, slug } },
  });
  if (existing) {
    return NextResponse.json({ error: "An agreement type with that name already exists." }, { status: 409 });
  }
  const created = await prisma.agreementType.create({
    data: { organizationId: user.activeOrg.id, name, slug, description, isDefault: false, isActive: true },
  });
  return NextResponse.json({ type: created }, { status: 201 });
}

export async function PATCH(req: Request) {
  const user = await getSessionUser();
  if (!user || !user.activeOrg) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!canMutate(user.activeOrgRole, user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const body = await req.json().catch(() => ({}));
  const id = String(body.id || "").trim();
  const existing = await prisma.agreementType.findFirst({
    where: { id, organizationId: user.activeOrg.id },
  });
  if (!existing) {
    return NextResponse.json({ error: "Agreement type not found." }, { status: 404 });
  }

  const name = body.name !== undefined ? String(body.name).trim().slice(0, 60) : existing.name;
  const description =
    body.description !== undefined ? String(body.description).trim().slice(0, 180) : existing.description;
  const isActive = body.isActive !== undefined ? Boolean(body.isActive) : existing.isActive;

  const updated = await prisma.agreementType.update({
    where: { id: existing.id },
    data: { name: name || existing.name, description, isActive },
  });
  return NextResponse.json({ type: updated });
}

export async function DELETE(req: Request) {
  const user = await getSessionUser();
  if (!user || !user.activeOrg) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!canMutate(user.activeOrgRole, user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id") || "";
  const existing = await prisma.agreementType.findFirst({
    where: { id, organizationId: user.activeOrg.id },
  });
  if (!existing) {
    return NextResponse.json({ error: "Agreement type not found." }, { status: 404 });
  }
  await prisma.agreementType.delete({ where: { id: existing.id } });
  return NextResponse.json({ ok: true });
}
