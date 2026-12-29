import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { authenticateApiKey } from "@/lib/integrations-crypto";

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await authenticateApiKey(req);
  if (!auth) {
    return NextResponse.json(
      { error: "Unauthorized. Provide a valid Authorization: Bearer <api_key> header." },
      { status: 401 }
    );
  }

  const { id } = await context.params;
  const request = await prisma.signatureRequest.findFirst({
    where: { id, organizationId: auth.organizationId },
    select: {
      id: true,
      title: true,
      projectName: true,
      category: true,
      status: true,
      originalHash: true,
      signedHash: true,
      createdAt: true,
      completedAt: true,
      signers: {
        orderBy: { orderIndex: "asc" },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          role: true,
          status: true,
          viewedAt: true,
          signedAt: true,
        },
      },
    },
  });

  if (!request) {
    return NextResponse.json({ error: "Signature request not found." }, { status: 404 });
  }

  return NextResponse.json({
    ...request,
    downloadUrl: `/api/v1/requests/${request.id}/download`,
  });
}
