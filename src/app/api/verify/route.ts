import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { readPdfBuffer, sha256Buffer } from "@/lib/storage";
import { matchesSha256 } from "@/lib/document-verification";

async function verifyDocument(hashToFind: string, idToFind: string) {
  const match = idToFind
    ? await prisma.signatureRequest.findUnique({ where: { id: idToFind }, include: { signers: { orderBy: { orderIndex: "asc" }, select: { role: true, status: true, signedAt: true } } } })
    : await prisma.signatureRequest.findFirst({
        where: { OR: [{ signedHash: hashToFind }, { originalHash: hashToFind }] },
        include: { signers: { orderBy: { orderIndex: "asc" }, select: { role: true, status: true, signedAt: true } } },
      });

  if (!match) return { verified: false, hash: hashToFind || undefined };

  const isSignedHash = Boolean(match.signedPdfPath && match.signedHash && (!hashToFind || matchesSha256(match.signedHash, hashToFind)));
  const path = (isSignedHash ? match.signedPdfPath : null) || match.originalPdfPath;
  const expectedHash = isSignedHash ? match.signedHash : match.originalHash;
  const matchType = isSignedHash
    ? match.status === "COMPLETED" ? "FINAL_SIGNED_PDF" : "PARTIAL_SIGNED_PDF"
    : "ORIGINAL_PDF";
  if (!path) {
    return { verified: false, hash: hashToFind || undefined, matchType, integrity: "MISSING" };
  }

  let actualHash: string | null = null;
  try {
    actualHash = sha256Buffer(await readPdfBuffer(path));
  } catch {
    // A missing or unreadable document must never be reported as intact.
  }

  const storedDigestMatches = matchesSha256(expectedHash, actualHash);
  const queryDigestMatches = !hashToFind || matchesSha256(hashToFind, actualHash);
  const verified = storedDigestMatches && queryDigestMatches;

  return {
    verified,
    hash: actualHash || hashToFind || undefined,
    matchType,
    integrity: verified ? "MATCH" : "MISMATCH",
    request: {
      id: match.id,
      status: match.status,
      completedAt: match.completedAt,
      originalHash: match.originalHash,
      signedHash: match.signedHash,
      signers: match.signers,
    },
  };
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const hashToFind = String(searchParams.get("hash") || "").trim();
    const idToFind = String(searchParams.get("id") || searchParams.get("requestId") || "").trim();
    if (!hashToFind && !idToFind) return NextResponse.json({ error: "Provide a SHA-256 hash or Request ID." }, { status: 400 });
    return NextResponse.json(await verifyDocument(hashToFind, idToFind));
  } catch (err) {
    console.error("Verify GET error:", err);
    return NextResponse.json({ error: "Verification failed." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const contentType = req.headers.get("content-type") || "";
    let hashToFind = "";
    let idToFind = "";
    if (contentType.includes("multipart/form-data")) {
      const contentLength = Number(req.headers.get("content-length") || 0);
      if (contentLength > 12 * 1024 * 1024) return NextResponse.json({ error: "PDF must be 10 MB or smaller." }, { status: 413 });
      const formData = await req.formData();
      const file = formData.get("file");
      if (file instanceof File) {
        if (file.size > 10 * 1024 * 1024) return NextResponse.json({ error: "PDF must be 10 MB or smaller." }, { status: 413 });
        hashToFind = sha256Buffer(Buffer.from(await file.arrayBuffer()));
      }
      idToFind = String(formData.get("requestId") || "").trim();
    } else {
      const body = await req.json();
      hashToFind = String(body.hash || "").trim();
      idToFind = String(body.requestId || "").trim();
    }
    if (!hashToFind && !idToFind) return NextResponse.json({ error: "Provide a signed PDF file, SHA-256 hash, or Request ID." }, { status: 400 });
    return NextResponse.json(await verifyDocument(hashToFind, idToFind));
  } catch (err) {
    console.error("Verify POST error:", err);
    return NextResponse.json({ error: "Verification failed." }, { status: 500 });
  }
}
