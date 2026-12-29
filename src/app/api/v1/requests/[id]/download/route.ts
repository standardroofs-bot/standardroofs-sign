import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { authenticateApiKey } from "@/lib/integrations-crypto";
import { readPdfBuffer } from "@/lib/storage";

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
      status: true,
      signedPdfPath: true,
      originalPdfPath: true,
    },
  });

  if (!request) {
    return NextResponse.json({ error: "Signature request not found." }, { status: 404 });
  }

  const targetPath = request.signedPdfPath || request.originalPdfPath;
  if (!targetPath) {
    return NextResponse.json({ error: "PDF file not available." }, { status: 404 });
  }

  try {
    const bytes = await readPdfBuffer(targetPath);
    const safeName = request.title.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 60) || "document";
    return new NextResponse(new Uint8Array(bytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${safeName}.pdf"`,
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return NextResponse.json({ error: "Stored PDF could not be read." }, { status: 404 });
  }
}
