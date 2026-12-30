import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { savePdfBuffer } from "@/lib/storage";
import {
  generateSampleRoofingPdf,
  getPdfPageCount,
  normalizePdfBuffer,
} from "@/lib/pdf";
import {
  convertDocxToPdf,
  convertSpreadsheetToPdf,
} from "@/lib/convertToPdf";
import { ROLE_COLORS } from "@/lib/types";
import { sanitizeDbError } from "@/lib/db-error";

const MAX_TEMPLATE_UPLOAD_BYTES = 25 * 1024 * 1024;
const MAX_SPREADSHEET_UPLOAD_BYTES = 10 * 1024 * 1024;

export async function GET() {
  const user = await getSessionUser();
  if (!user || !user.activeOrg) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const templates = await prisma.template.findMany({
    where: { organizationId: user.activeOrg.id },
    orderBy: { updatedAt: "desc" },
    include: {
      createdBy: { select: { name: true, email: true } },
      _count: { select: { requests: true } },
    },
  });

  return NextResponse.json({ templates });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user || !user.activeOrg) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const name = String(formData.get("name") || "").trim();
    const category = String(formData.get("category") || "QUOTATION_BOQ");
    const description = String(formData.get("description") || "").trim();
    const sampleKind = formData.get("sampleKind") as
      | "quotation"
      | "fabrication"
      | "handover"
      | null;
    const file = formData.get("file") as File | null;
    const structuredContentRaw = String(formData.get("structuredContent") || "").trim();
    const rolesJsonOverride = String(formData.get("rolesJson") || "").trim();

    if (user.role !== "SUPER_ADMIN" && user.activeOrgRole === "VIEWER") {
      return NextResponse.json(
        { error: "Viewers do not have permission to create or publish templates." },
        { status: 403 }
      );
    }

    let pdfBuffer: Buffer;
    let defaultName = name;

    if (file && file.size > 0) {
      const lowerName = file.name.toLowerCase();
      if (file.size > MAX_TEMPLATE_UPLOAD_BYTES) {
        return NextResponse.json({ error: "Files must be 25 MB or smaller." }, { status: 413 });
      }
      const isSpreadsheet = [".xlsx", ".xls", ".csv"].some((extension) => lowerName.endsWith(extension));
      if (isSpreadsheet && file.size > MAX_SPREADSHEET_UPLOAD_BYTES) {
        return NextResponse.json({ error: "Spreadsheet files must be 10 MB or smaller." }, { status: 413 });
      }
      const arrayBuf = await file.arrayBuffer();
      const rawBuffer = Buffer.from(arrayBuf);
      if (!defaultName) {
        defaultName = file.name.replace(/\.(pdf|docx|doc|xlsx|xls|csv)$/i, "");
      }

      if (lowerName.endsWith(".docx")) {
        pdfBuffer = await convertDocxToPdf(rawBuffer, defaultName || "Word Document");
      } else if (
        lowerName.endsWith(".xlsx") ||
        lowerName.endsWith(".xls") ||
        lowerName.endsWith(".csv")
      ) {
        pdfBuffer = await convertSpreadsheetToPdf(
          rawBuffer,
          defaultName || "Spreadsheet"
        );
      } else if (lowerName.endsWith(".doc")) {
        return NextResponse.json(
          {
            error:
              "Legacy .doc binary format is not supported. Please Save As .docx or .pdf in Microsoft Word and upload.",
          },
          { status: 400 }
        );
      } else {
        pdfBuffer = normalizePdfBuffer(rawBuffer);
      }
    } else if (sampleKind) {
      pdfBuffer = await generateSampleRoofingPdf(sampleKind);
      if (!defaultName) {
        defaultName =
          sampleKind === "quotation"
            ? "Standard Roofs Quotation & BOQ"
            : sampleKind === "fabrication"
            ? "Fabrication Truss Drawing Approval"
            : "Site Measurement & Handover Certificate";
      }
    } else if (structuredContentRaw) {
      const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
      const parsed = JSON.parse(structuredContentRaw) as {
        title?: string;
        docTypeLabel?: string;
        organizationName?: string;
        clauses?: { heading: string; body: string }[];
        includeWitnessBlock?: boolean;
      };
      const doc = await PDFDocument.create();
      let page = doc.addPage([595.28, 841.89]); // A4
      const fontRegular = await doc.embedFont(StandardFonts.Helvetica);
      const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
      let y = 780;

      const safeText = (s: string) =>
        s
          .replace(/[\u2013\u2014]/g, "-")
          .replace(/[\u2018\u2019]/g, "'")
          .replace(/[\u201C\u201D]/g, '"')
          .replace(/\u2022/g, "|")
          .replace(/[^\x20-\x7E]/g, " ");
      page.drawText(safeText(parsed.docTypeLabel || "AGREEMENT").toUpperCase(), {
        x: 50,
        y,
        size: 9,
        font: fontBold,
        color: rgb(0.145, 0.388, 0.922),
      });
      y -= 24;
      page.drawText(safeText(parsed.title || defaultName || "Untitled Agreement"), {
        x: 50,
        y,
        size: 18,
        font: fontBold,
        color: rgb(0.06, 0.09, 0.16),
      });
      y -= 18;
      page.drawText(safeText(`Prepared by ${parsed.organizationName || user.activeOrg.name}`), {
        x: 50,
        y,
        size: 10,
        font: fontRegular,
        color: rgb(0.39, 0.45, 0.55),
      });
      y -= 24;
      page.drawLine({
        start: { x: 50, y },
        end: { x: 545, y },
        thickness: 1,
        color: rgb(0.88, 0.91, 0.94),
      });
      y -= 26;

      for (const clause of parsed.clauses || []) {
        if (y < 140) {
          page = doc.addPage([595.28, 841.89]);
          y = 780;
        }
        page.drawText(safeText(clause.heading || "Clause"), {
          x: 50,
          y,
          size: 12,
          font: fontBold,
          color: rgb(0.06, 0.09, 0.16),
        });
        y -= 16;
        const words = safeText(clause.body || "").split(/\s+/);
        let line = "";
        for (const word of words) {
          const next = line ? `${line} ${word}` : word;
          if (next.length > 82) {
            page.drawText(line, { x: 50, y, size: 10, font: fontRegular, color: rgb(0.2, 0.25, 0.33) });
            y -= 14;
            line = word;
          } else {
            line = next;
          }
        }
        if (line) {
          page.drawText(line, { x: 50, y, size: 10, font: fontRegular, color: rgb(0.2, 0.25, 0.33) });
          y -= 22;
        }
      }

      if (parsed.includeWitnessBlock) {
        if (y < 180) {
          page = doc.addPage([595.28, 841.89]);
          y = 780;
        }
        y -= 12;
        page.drawRectangle({
          x: 50,
          y: y - 76,
          width: 495,
          height: 84,
          borderColor: rgb(0.145, 0.388, 0.922),
          borderWidth: 1,
          color: rgb(0.95, 0.97, 1),
        });
        page.drawText("WITNESS ATTESTATION BLOCK", {
          x: 64,
          y: y - 14,
          size: 9,
          font: fontBold,
          color: rgb(0.145, 0.388, 0.922),
        });
        page.drawText("I attest that the primary signer executed this document voluntarily and in my presence.", {
          x: 64,
          y: y - 32,
          size: 9,
          font: fontRegular,
          color: rgb(0.2, 0.25, 0.33),
        });
        page.drawText("Witness Name / Signature: ___________________________   Date: _______________", {
          x: 64,
          y: y - 58,
          size: 9,
          font: fontRegular,
          color: rgb(0.2, 0.25, 0.33),
        });
      }

      pdfBuffer = Buffer.from(await doc.save());
      if (!defaultName) defaultName = parsed.title || "Structured Template";
    } else {
      return NextResponse.json(
        { error: "Please upload a PDF file or choose a sample roofing template." },
        { status: 400 }
      );
    }

    const pageCount = await getPdfPageCount(pdfBuffer);
    const saved = await savePdfBuffer("uploads", defaultName || "template", pdfBuffer);

    const org = await prisma.organization.findUnique({
      where: { id: user.activeOrg.id },
      select: {
        id: true,
        storageUsedBytes: true,
        storageLimitBytes: true,
        storageQuotaBytes: true,
      },
    });
    const currentUsed = org?.storageUsedBytes ?? BigInt(0);
    const storageLimit = org?.storageLimitBytes ?? org?.storageQuotaBytes ?? BigInt(1073741824);

    if (currentUsed + BigInt(saved.sizeBytes) > storageLimit) {
      return NextResponse.json(
        { error: "Organization Drive storage quota reached. Upgrade your Drive plan to upload more documents." },
        { status: 403 }
      );
    }

    const requirePhotoLocation = formData.get("requirePhotoLocation") === "true";

    let defaultRoles = [
      { name: "Client", color: ROLE_COLORS[0] },
      { name: "Authorized Witness", color: ROLE_COLORS[1], roleType: "WITNESS" },
    ];
    if (rolesJsonOverride) {
      try {
        const parsedRoles = JSON.parse(rolesJsonOverride);
        if (Array.isArray(parsedRoles) && parsedRoles.length > 0) {
          defaultRoles = parsedRoles;
        }
      } catch {
        // fallback to defaultRoles
      }
    }

    const defaultFields = sampleKind
      ? [
          {
            id: "f_client_sig",
            role: "Client",
            type: "signature",
            label: "Client Signature",
            page: 1,
            x: 0.09,
            y: 0.76,
            width: 0.34,
            height: 0.08,
            required: true,
          },
          {
            id: "f_client_date",
            role: "Client",
            type: "date",
            label: "Date",
            page: 1,
            x: 0.09,
            y: 0.85,
            width: 0.22,
            height: 0.035,
            required: true,
          },
          {
            id: "f_sr_sig",
            role: "Standard Roofs Engineer",
            type: "signature",
            label: "Authorized Sign",
            page: 1,
            x: 0.55,
            y: 0.76,
            width: 0.34,
            height: 0.08,
            required: true,
          },
        ]
      : [];

    const template = await prisma.template.create({
      data: {
        organizationId: user.activeOrg.id,
        name: defaultName || "Untitled Roofing Template",
        category,
        description,
        pdfPath: saved.relativePath,
        fileSizeBytes: saved.sizeBytes,
        pageCount,
        originalHash: saved.hash,
        requirePhotoLocation,
        rolesJson: JSON.stringify(defaultRoles),
        fieldsJson: JSON.stringify(defaultFields),
        createdById: user.id,
      },
    });

    await prisma.organization.update({
      where: { id: user.activeOrg.id },
      data: { storageUsedBytes: { increment: BigInt(saved.sizeBytes) } },
    });

    return NextResponse.json({ template }, { status: 201 });
  } catch (err) {
    // REQ-OWN-10 / T2: Never expose raw Prisma/ORM errors to end users.
    const errObj = err as { code?: string; name?: string } | null;
    if (errObj?.code?.startsWith("P") || errObj?.name?.includes("Prisma")) {
      const safe = sanitizeDbError(err, { route: "POST /api/templates", orgId: user.activeOrg?.id });
      return NextResponse.json({ error: safe.message, code: safe.code }, { status: safe.status });
    }
    console.error("Create template error:", err);
    return NextResponse.json(
      {
        error: "Could not process PDF file. Please ensure it is a valid, uncorrupted PDF under 25 MB.",
      },
      { status: 400 }
    );
  }
}

