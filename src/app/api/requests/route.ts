import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { generateSecureToken, readPdfBuffer, savePdfBuffer } from "@/lib/storage";
import { dispatchInvite } from "@/lib/dispatch";
import type { DocumentField } from "@/lib/types";
import {
  creditBalancesAfterRefund,
  creditBalancesAfterSend,
  hasEnoughDocumentCredits,
} from "@/lib/credit-ledger";
import { sanitizeDbError } from "@/lib/db-error";

export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user || !user.activeOrg) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const category = searchParams.get("category");

  const requests = await prisma.signatureRequest.findMany({
    where: {
      organizationId: user.activeOrg.id,
      ...(status && status !== "ALL" ? { status } : {}),
      ...(category && category !== "ALL" ? { category } : {}),
    },
    orderBy: { createdAt: "desc" },
    include: {
      signers: { orderBy: { orderIndex: "asc" } },
      template: { select: { name: true } },
      createdBy: { select: { name: true } },
    },
  });

  return NextResponse.json({ requests, creditBalance: user.activeOrg.creditBalance });
}
interface IncomingSigner {
  role: string;
  name: string;
  email?: string;
  phone?: string;
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user || !user.activeOrg) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let reservedCredits = 0;
  let createdDocumentCount = 0;
  try {
    const body = await req.json();
    const templateId = body.templateId ? String(body.templateId) : null;
    if (!templateId) {
      return NextResponse.json(
        { error: "Please select a template." },
        { status: 400 }
      );
    }

    const template = await prisma.template.findFirst({
      where: { id: templateId, organizationId: user.activeOrg.id },
    });
    if (!template) {
      return NextResponse.json({ error: "Template not found." }, { status: 404 });
    }

    const org = await prisma.organization.findUnique({
      where: { id: user.activeOrg.id },
      select: {
        id: true,
        name: true,
        status: true,
        planTier: true,
        creditBalance: true,
        docsSentThisMonth: true,
        monthlyDocLimit: true,
        storageUsedBytes: true,
        storageLimitBytes: true,
        storageQuotaBytes: true,
        billingCycleResetAt: true,
        createdAt: true,
      },
    });
    if (!org) {
      return NextResponse.json({ error: "Organization not found." }, { status: 404 });
    }

    if (org.status === "SUSPENDED") {
      return NextResponse.json(
        { error: "Your workspace has been suspended. Please contact platform administration to restore access." },
        { status: 403 }
      );
    }

    const mode = body.mode === "BULK" ? "BULK" : "SINGLE";
    const bulkRecipients = mode === "BULK" && Array.isArray(body.bulkRecipients)
      ? (body.bulkRecipients as IncomingSigner[]).filter((recipient) =>
          String(recipient.name || "").trim() &&
          (String(recipient.email || "").trim() || String(recipient.phone || "").trim())
        )
      : [];
    const signersInput = mode === "SINGLE" && Array.isArray(body.signers)
      ? (body.signers as IncomingSigner[])
      : [];
    if (mode === "BULK" && bulkRecipients.length === 0) {
      return NextResponse.json({ error: "Add a valid recipient with a name and email or phone." }, { status: 400 });
    }
    if (mode === "SINGLE") {
      if (signersInput.length === 0) {
        return NextResponse.json({ error: "At least one recipient is required." }, { status: 400 });
      }
      for (const signer of signersInput) {
        if (!String(signer.name || "").trim() || (!String(signer.email || "").trim() && !String(signer.phone || "").trim())) {
          return NextResponse.json({ error: `Enter Name and Email or Phone for ${signer.role || "Recipient"}.` }, { status: 400 });
        }
      }
    }
    const requestsToCreateCount = mode === "BULK" ? bulkRecipients.length : 1;
    if (!hasEnoughDocumentCredits(org.creditBalance, requestsToCreateCount)) {
      return NextResponse.json(
        { error: "You’re out of document credits. Upgrade your plan or purchase a credit top-up to send documents.", code: "NO_CREDITS", creditBalance: org.creditBalance },
        { status: 403 }
      );
    }

    // Reset the legacy usage counter for reporting; credits are the send entitlement.
    const now = new Date();
    if (org.billingCycleResetAt && now > org.billingCycleResetAt) {
      const nextMonth = new Date(now);
      nextMonth.setMonth(nextMonth.getMonth() + 1);
      await prisma.organization.update({
        where: { id: org.id },
        data: { docsSentThisMonth: 0, billingCycleResetAt: nextMonth },
      });
    }

    // Check & Enforce Storage Quotas
    const storageUsed = org.storageUsedBytes ?? BigInt(0);
    const storageLimit = org.storageLimitBytes ?? org.storageQuotaBytes ?? BigInt(1073741824);
    const estimatedNewBytes = BigInt(template.fileSizeBytes || 50000) * BigInt(requestsToCreateCount);
    if (storageUsed + estimatedNewBytes > storageLimit) {
      return NextResponse.json(
        {
          error: "Cloud Drive storage quota exceeded. Upgrade your plan to send additional documents.",
          code: "STORAGE_LIMIT_EXCEEDED",
        },
        { status: 403 }
      );
    }

    const creditBatchId = generateSecureToken();
    const reservation = await prisma.$transaction(async (tx) => {
      const changed = await tx.organization.updateMany({
        where: { id: org.id, creditBalance: { gte: requestsToCreateCount } },
        data: {
          creditBalance: { decrement: requestsToCreateCount },
          docsSentThisMonth: { increment: requestsToCreateCount },
        },
      });
      if (changed.count !== 1) return null;
      const after = await tx.organization.findUniqueOrThrow({ where: { id: org.id }, select: { creditBalance: true } });
      const ledgerBalances = creditBalancesAfterSend(after.creditBalance, requestsToCreateCount);
      await tx.creditTransaction.createMany({
        data: ledgerBalances.map((balanceAfter, index) => ({
          organizationId: org.id,
          type: "DOCUMENT_SEND",
          amount: -1,
          balanceAfter,
          referenceId: `${creditBatchId}:${index + 1}`,
          description: `Credit reserved for document send (${index + 1} of ${requestsToCreateCount})`,
        })),
      });
      return after.creditBalance;
    });
    if (reservation === null) {
      return NextResponse.json(
        { error: "You’re out of document credits. Upgrade your plan or purchase a credit top-up to send documents.", code: "NO_CREDITS", creditBalance: org.creditBalance },
        { status: 403 }
      );
    }
    reservedCredits = requestsToCreateCount;

    const title = String(body.title || template.name).trim();
    const projectName = String(body.projectName || "").trim();
    const category = String(body.category || template.category || "GENERAL");
    const message = String(body.message || "").trim();
    const signingOrder =
      body.signingOrder === "PARALLEL" ? "PARALLEL" : "SEQUENTIAL";
    const channels: string[] = Array.isArray(body.channels) && body.channels.length > 0
      ? body.channels.map(String)
      : ["WHATSAPP", "EMAIL", "SMS"];

    const settings = await prisma.companySettings.findUnique({
      where: { id: "default" },
    });

    const requireSelfie = body.requireSelfie !== undefined ? Boolean(body.requireSelfie) : true;
    const requireGps = body.requireGps !== undefined
      ? Boolean(body.requireGps)
      : Boolean(body.requirePhotoLocation ?? template.requirePhotoLocation);
    const requirePhotoLocation = requireSelfie || requireGps;

    const isConfidential = Boolean(body.isConfidential);
    const accessPasscode = body.accessPasscode ? String(body.accessPasscode).trim() : null;
    const requiredAttachments = Array.isArray(body.requiredAttachments) ? body.requiredAttachments : [];
    const requiredAttachmentsJson = JSON.stringify(requiredAttachments);
    const expiryDays = Math.max(1, Math.min(180, Number(body.expiryDays) || 14));
    const expiresAt = new Date(Date.now() + expiryDays * 24 * 60 * 60 * 1000);

    const orgUrl = user.activeOrg.publicBaseUrl?.trim() || "";
    const settingsUrl = settings?.publicBaseUrl?.trim() || "";
    const configuredUrl = orgUrl || settingsUrl;

    // Use configured public URL if present (so signers receive a real public https link on WhatsApp/SMS).
    // Only fall back to origin or localhost if no public URL is configured.
    let rawBaseUrl = configuredUrl;
    if (!rawBaseUrl) {
      rawBaseUrl = req.headers.get("origin") || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3030";
    }
    const baseUrl = rawBaseUrl.replace(/\/+$/, "");

    const originalBuffer = await readPdfBuffer(template.pdfPath);
    const fields = JSON.parse(template.fieldsJson || "[]") as DocumentField[];

    const createdRequests = [];

    if (mode === "BULK") {
      const defaultRole =
        fields[0]?.role ||
        (JSON.parse(template.rolesJson || "[]")[0]?.name as string) ||
        "Client";

      for (const r of bulkRecipients) {
        const cleanName = String(r.name || "").trim();
        const cleanEmail = String(r.email || "").trim().toLowerCase();
        const cleanPhone = String(r.phone || "").trim();
        if (!cleanName || (!cleanEmail && !cleanPhone)) continue;

        const copiedPdf = await savePdfBuffer("uploads", title, originalBuffer);
        const token = generateSecureToken();
        const docTitle = `${title} — ${cleanName}`;

        const created = await prisma.signatureRequest.create({
          data: {
            organizationId: user.activeOrg.id,
            title: docTitle,
            projectName,
            category,
            message,
            status: "SENT",
            signingOrder: "SEQUENTIAL",
            requirePhotoLocation,
            requireSelfie,
            requireGps,
            isConfidential,
            accessPasscode,
            requiredAttachmentsJson,
            expiresAt,
            originalPdfPath: copiedPdf.relativePath,
            fileSizeBytes: copiedPdf.sizeBytes,
            originalHash: copiedPdf.hash,
            fieldsJson: JSON.stringify(fields),
            templateId: template.id,
            createdById: user.id,
            signers: {
              create: [
                {
                  role: r.role || defaultRole,
                  name: cleanName,
                  email: cleanEmail,
                  phone: cleanPhone,
                  channels: channels.join(","),
                  orderIndex: 0,
                  accessPasscode: accessPasscode || null,
                  token,
                  status: "PENDING",
                },
              ],
            },
            auditEvents: {
              create: {
                action: "CREATED",
                details: `Bulk request sent to ${cleanName} by ${user.name}`,
                seenByAdmin: true,
              },
            },
          },
          include: { signers: true },
        });

        createdDocumentCount += 1;

        const signer = created.signers[0];
        const signUrl = `${baseUrl}/s/${signer.token}`;
        const dispatch = await dispatchInvite({
          signerId: signer.id,
          requestId: created.id,
          name: signer.name,
          email: signer.email,
          phone: signer.phone,
          channels,
          documentTitle: created.title,
          projectName: created.projectName,
          message: created.message,
          signUrl,
          organization: org,
        });

        if (dispatch.email.sent || dispatch.whatsapp.autoSent || dispatch.sms.autoSent) {
          await prisma.signatureRequest.update({ where: { id: created.id }, data: { status: "DELIVERED" } });
          created.status = "DELIVERED";
        }

        createdRequests.push({
          request: created,
          signUrl,
          dispatch,
        });
      }

      // Update Organization quota tracking
      const totalBytes = createdRequests.reduce((acc, curr) => acc + (curr.request.fileSizeBytes || 0), 0);
      await prisma.organization.update({
        where: { id: org.id },
        data: {
          storageUsedBytes: { increment: totalBytes },
        },
      });

      return NextResponse.json(
        {
          mode: "BULK",
          count: createdRequests.length,
          request: createdRequests[0].request,
          items: createdRequests,
        },
        { status: 201 }
      );
    }

    // SINGLE / MULTI-PARTY MODE
    const copiedPdf = await savePdfBuffer("uploads", title, originalBuffer);

    const created = await prisma.signatureRequest.create({
      data: {
        organizationId: user.activeOrg.id,
        title,
        projectName,
        category,
        message,
        status: "SENT",
        signingOrder,
        requirePhotoLocation,
        requireSelfie,
        requireGps,
        isConfidential,
        accessPasscode,
        requiredAttachmentsJson,
        expiresAt,
        originalPdfPath: copiedPdf.relativePath,
        fileSizeBytes: copiedPdf.sizeBytes,
        originalHash: copiedPdf.hash,
        fieldsJson: JSON.stringify(fields),
        templateId: template.id,
        createdById: user.id,
        signers: {
          create: signersInput.map((s, idx) => ({
            role: String(s.role || "Client"),
            name: String(s.name || "").trim(),
            email: String(s.email || "").trim().toLowerCase(),
            phone: String(s.phone || "").trim(),
            channels: channels.join(","),
            orderIndex: idx,
            accessPasscode: accessPasscode || null,
            token: generateSecureToken(),
            status:
              signingOrder === "SEQUENTIAL" && idx > 0 ? "WAITING" : "PENDING",
          })),
        },
        auditEvents: {
          create: {
            action: "CREATED",
            details: `Sent "${title}" to ${signersInput.map((s) => s.name).join(", ")}`,
            seenByAdmin: true,
          },
        },
      },
      include: { signers: { orderBy: { orderIndex: "asc" } } },
    });

    createdDocumentCount = 1;

    const dispatchResults = [];
    for (const signer of created.signers) {
      if (signer.status !== "PENDING") continue;
      const signUrl = `${baseUrl}/s/${signer.token}`;
      const dispatch = await dispatchInvite({
        signerId: signer.id,
        requestId: created.id,
        name: signer.name,
        email: signer.email,
        phone: signer.phone,
        channels,
        documentTitle: created.title,
        projectName: created.projectName,
        message: created.message,
        signUrl,
        organization: org,
      });

      if (dispatch.email.sent || dispatch.whatsapp.autoSent || dispatch.sms.autoSent) {
        await prisma.signatureRequest.update({ where: { id: created.id }, data: { status: "DELIVERED" } });
        created.status = "DELIVERED";
      }

      if (dispatch.email.sent || dispatch.whatsapp.autoSent || dispatch.sms.autoSent) {
        await prisma.auditEvent.create({
          data: {
            requestId: created.id,
            signerId: signer.id,
            action: "SENT",
            details: `Dispatched to ${signer.name} (${[
              dispatch.email.sent ? "Email" : null,
              dispatch.whatsapp.autoSent ? "WhatsApp" : null,
              dispatch.sms.autoSent ? "SMS" : null,
            ]
              .filter(Boolean)
              .join(", ")})`,
            seenByAdmin: true,
          },
        });
      }

      dispatchResults.push({
        signerId: signer.id,
        name: signer.name,
        signUrl,
        dispatch,
      });
    }

    // Update Organization quota tracking
    await prisma.organization.update({
      where: { id: org.id },
      data: {
        storageUsedBytes: { increment: created.fileSizeBytes || 0 },
      },
    });

    return NextResponse.json(
      { mode: "SINGLE", request: created, dispatchResults },
      { status: 201 }
    );
  } catch (err) {
    console.error("Create request error:", err);
    const refundAmount = reservedCredits - createdDocumentCount;
    if (refundAmount > 0) {
      try {
        await prisma.$transaction(async (tx) => {
          await tx.organization.update({ where: { id: user.activeOrg!.id }, data: { creditBalance: { increment: refundAmount } } });
          const after = await tx.organization.findUniqueOrThrow({ where: { id: user.activeOrg!.id }, select: { creditBalance: true } });
          const ledgerBalances = creditBalancesAfterRefund(after.creditBalance, refundAmount);
          await tx.creditTransaction.createMany({
            data: ledgerBalances.map((balanceAfter, index) => ({
              organizationId: user.activeOrg!.id,
              type: "CREDIT_REFUND",
              amount: 1,
              balanceAfter,
              referenceId: `${generateSecureToken()}:${index + 1}`,
              description: "Credit returned because document request creation failed",
            })),
          });
        });
      } catch (refundError) {
        console.error("Credit reservation refund failed:", refundError);
      }
    }
    const safe = sanitizeDbError(err, { route: "POST /api/requests", orgId: user.activeOrg?.id });
    return NextResponse.json(
      { error: safe.message, code: safe.code },
      { status: safe.status }
    );
  }
}
