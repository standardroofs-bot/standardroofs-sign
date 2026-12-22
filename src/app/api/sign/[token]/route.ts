import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { readPdfBuffer, savePdfBuffer, generateSecureToken } from "@/lib/storage";
import { applySignaturesAndFinalizePdf } from "@/lib/pdf";
import { dispatchInvite, sendCompletedCopiesEmail } from "@/lib/dispatch";
import { ACTIVE_SIGNING_STATUSES, CLAIMABLE_SIGNER_STATUSES, canSignerSubmit, needsSigningPdfRecovery } from "@/lib/signing-state";
import { reverseGeocode } from "@/lib/geocode";
import { CATEGORY_LABELS, type DocumentCategory, type DocumentField } from "@/lib/types";

function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "127.0.0.1";
}

export async function GET(
  req: Request,
  context: { params: Promise<{ token: string }> }
) {
  const { token } = await context.params;

  const signer = await prisma.signer.findUnique({
    where: { token },
    include: {
      request: {
        include: {
          organization: true,
          signers: {
            orderBy: { orderIndex: "asc" },
            select: { id: true, role: true, name: true, status: true, signedAt: true },
          },
        },
      },
    },
  });

  if (!signer) {
    return NextResponse.json({ error: "Invalid or expired signing link." }, { status: 404 });
  }

  if (signer.request.organization?.status === "SUSPENDED") {
    return NextResponse.json(
      { error: "This document's issuing organization is temporarily unavailable. Please contact the sender." },
      { status: 403 }
    );
  }

  const requestExpired = Boolean(signer.request.expiresAt && new Date() > signer.request.expiresAt && ACTIVE_SIGNING_STATUSES.includes(signer.request.status as (typeof ACTIVE_SIGNING_STATUSES)[number]));
  if (requestExpired) {
    const expired = await prisma.signatureRequest.updateMany({
      where: { id: signer.requestId, status: { in: [...ACTIVE_SIGNING_STATUSES] }, expiresAt: { lte: new Date() } },
      data: { status: "EXPIRED" },
    });
    if (expired.count === 1) signer.request.status = "EXPIRED";
  }

  const settings = await prisma.companySettings.findUnique({
    where: { id: "default" },
  });

  if (signer.status === "PENDING" && ACTIVE_SIGNING_STATUSES.includes(signer.request.status as (typeof ACTIVE_SIGNING_STATUSES)[number])) {
    const ip = getClientIp(req);
    const ua = req.headers.get("user-agent") || "";
    const markedViewed = await prisma.signer.updateMany({
      where: { id: signer.id, status: "PENDING", request: { is: { status: { in: [...ACTIVE_SIGNING_STATUSES] } } } },
      data: { status: "VIEWED", viewedAt: new Date(), ipAddress: ip, userAgent: ua },
    });
    if (markedViewed.count === 1) await prisma.auditEvent.create({
      data: {
        requestId: signer.requestId,
        signerId: signer.id,
        action: "VIEWED",
        details: `${signer.name} (${signer.role}) opened the document`,
        ipAddress: ip,
        userAgent: ua,
      },
    });
    signer.status = "VIEWED";
    if (!requestExpired && ["SENT", "DELIVERED"].includes(signer.request.status)) {
      await prisma.signatureRequest.update({ where: { id: signer.requestId }, data: { status: "VIEWED" } });
      signer.request.status = "VIEWED";
    }
  }

  const fields = JSON.parse(signer.request.fieldsJson || "[]") as DocumentField[];
  const actualPasscode = signer.accessPasscode || signer.request.accessPasscode;
  const requiresPasscode = Boolean(actualPasscode);
  const isPasscodeVerified = Boolean(signer.passcodeVerifiedAt) || signer.status === "SIGNED";
  const requiredAttachments = JSON.parse(signer.request.requiredAttachmentsJson || "[]");
  const attachments = JSON.parse(signer.attachmentsJson || "[]");
  const signedSignerCount = signer.request.signers.filter((item) => item.status === "SIGNED").length;
  const finalizationPending = needsSigningPdfRecovery(
    signedSignerCount,
    signer.request.finalizedSignerCount,
    signer.request.status
  );

  return NextResponse.json({
    company: {
      name: signer.request.organization?.name || settings?.companyName || "Standard e-Sign",
      tagline: signer.request.organization?.tagline || settings?.tagline || "Electronic Signature & Verification",
      website: signer.request.organization?.website || settings?.website || "",
      phone: signer.request.organization?.phone || settings?.phone || "",
    },
    signer: {
      id: signer.id,
      role: signer.role,
      name: signer.name,
      email: signer.email,
      status: signer.status,
      signedAt: signer.signedAt,
      passcodeVerified: isPasscodeVerified,
      declinedReason: signer.declinedReason,
    },
    request: {
      id: signer.request.id,
      title: signer.request.title,
      projectName: signer.request.projectName,
      category: signer.request.category,
      message: signer.request.message,
      status: signer.request.status,
      declinedReason: signer.request.declinedReason,
      expiresAt: signer.request.expiresAt,
      isExpired: requestExpired,
      requirePhotoLocation: signer.request.requirePhotoLocation,
      requireSelfie: signer.request.requireSelfie,
      requireGps: signer.request.requireGps,
      isConfidential: signer.request.isConfidential,
      requiresPasscode,
      isPasscodeVerified,
      requiredAttachments,
      // Attachment data URLs may contain identity documents. Keep them behind
      // the same passcode gate as the document itself.
      attachments: isPasscodeVerified ? attachments : [],
      signedHash: signer.request.signedHash,
      hasSignedPdf: Boolean(signer.request.signedPdfPath),
      finalizationPending,
      signers: signer.request.signers,
      fields: requiresPasscode && !isPasscodeVerified ? [] : fields,
    },
  }, { headers: { "Cache-Control": "no-store, private", "Pragma": "no-cache", "Referrer-Policy": "no-referrer" } });
}

export async function POST(
  req: Request,
  context: { params: Promise<{ token: string }> }
) {
  const { token } = await context.params;

  const signer = await prisma.signer.findUnique({
    where: { token },
    include: {
      request: {
        include: {
          organization: true,
          signers: { orderBy: { orderIndex: "asc" } },
        },
      },
    },
  });

  if (!signer) {
    return NextResponse.json({ error: "Invalid signing link." }, { status: 404 });
  }

  const signedSignerCount = signer.request.signers.filter((item) => item.status === "SIGNED").length;
  const isFinalizationRetry = signer.status === "SIGNED" && needsSigningPdfRecovery(
    signedSignerCount,
    signer.request.finalizedSignerCount,
    signer.request.status
  );

  if (signer.request.status === "VOIDED") {
    return NextResponse.json({ error: "This request has been voided." }, { status: 400 });
  }

  if (signer.request.status === "DECLINED" || signer.request.status === "REJECTED") {
    return NextResponse.json({ error: "This request has been declined." }, { status: 400 });
  }

  if (signer.request.organization?.status === "SUSPENDED") {
    return NextResponse.json(
      { error: "This document's issuing organization is temporarily unavailable. Please contact the sender." },
      { status: 403 }
    );
  }

  if (!isFinalizationRetry && signer.request.expiresAt && new Date() > signer.request.expiresAt) {
    if (signer.request.status !== "EXPIRED") {
      await prisma.signatureRequest.update({ where: { id: signer.requestId }, data: { status: "EXPIRED" } });
    }
    return NextResponse.json({ error: "This document has expired and can no longer be signed." }, { status: 400 });
  }

  if (signer.status === "WAITING") {
    return NextResponse.json(
      { error: "Waiting for an earlier signer to complete first." },
      { status: 400 }
    );
  }

  if (signer.status === "SIGNED" && !isFinalizationRetry) {
    return NextResponse.json(
      { error: "You have already signed this document." },
      { status: 400 }
    );
  }
  if (!isFinalizationRetry && !canSignerSubmit(signer.status, signer.request.status)) {
    return NextResponse.json({ error: "This signer cannot submit against the request’s current state." }, { status: 409 });
  }

  const body = await req.json();

  // Action: Decline to Sign with mandatory reason
  if (!isFinalizationRetry && body.action === "DECLINE_SIGNING") {
    const reason = String(body.reason || "Declined by signer").trim();
    const ip = getClientIp(req);
    const ua = req.headers.get("user-agent") || "";
    const now = new Date();

    await prisma.signer.update({
      where: { id: signer.id },
      data: {
        status: "REJECTED",
        declinedReason: reason,
        declinedAt: now,
      },
    });

    await prisma.signatureRequest.update({
      where: { id: signer.requestId },
      data: {
        status: "REJECTED",
        declinedReason: `${signer.name} (${signer.role}) declined: ${reason}`,
      },
    });

    await prisma.auditEvent.create({
      data: {
        requestId: signer.requestId,
        signerId: signer.id,
        action: "VOIDED",
        details: `${signer.name} (${signer.role}) declined to sign. Reason: ${reason}`,
        ipAddress: ip,
        userAgent: ua,
      },
    });

    return NextResponse.json({ success: true, status: "REJECTED" });
  }

  // Action: Reassign / Delegate signing responsibility
  if (!isFinalizationRetry && body.action === "REASSIGN_SIGNER") {
    const newName = String(body.name || "").trim();
    const newEmail = String(body.email || "").trim().toLowerCase();
    const newPhone = String(body.phone || "").trim();
    const reason = String(body.reason || "Delegated to another authorized signatory").trim();

    if (!newName || (!newEmail && !newPhone)) {
      return NextResponse.json(
        { error: "Please enter Name and either Email or Phone for the new signer." },
        { status: 400 }
      );
    }

    const ip = getClientIp(req);
    const ua = req.headers.get("user-agent") || "";
    const oldName = signer.name;
    const newToken = generateSecureToken();

    await prisma.signer.update({
      where: { id: signer.id },
      data: {
        name: newName,
        email: newEmail,
        phone: newPhone,
        token: newToken,
        status: "PENDING",
        reassignedReason: `Reassigned from ${oldName}. Reason: ${reason}`,
      },
    });

    await prisma.auditEvent.create({
      data: {
        requestId: signer.requestId,
        signerId: signer.id,
        action: "SENT",
        details: `${oldName} reassigned signing responsibility to ${newName} (${signer.role}). Reason: ${reason}`,
        ipAddress: ip,
        userAgent: ua,
      },
    });

    // Dispatch invitation to new recipient
    const settings = await prisma.companySettings.findUnique({ where: { id: "default" } });
    const rawBaseUrl =
      signer.request.organization?.publicBaseUrl?.trim() ||
      settings?.publicBaseUrl?.trim() ||
      req.headers.get("origin") ||
      "http://localhost:3030";
    const baseUrl = rawBaseUrl.replace(/\/+$/, "");
    const signUrl = `${baseUrl}/s/${newToken}`;

    await dispatchInvite({
      signerId: signer.id,
      requestId: signer.requestId,
      name: newName,
      email: newEmail,
      phone: newPhone,
      channels: signer.channels ? signer.channels.split(",") : ["WHATSAPP", "EMAIL"],
      documentTitle: signer.request.title,
      projectName: signer.request.projectName,
      message: `Document reassigned to you by ${oldName}. Note: ${reason}`,
      signUrl,
    });

    return NextResponse.json({ success: true, status: "REASSIGNED", signUrl });
  }

  // Action: Verify Access Passcode / PIN for confidential documents
  if (!isFinalizationRetry && body.action === "VERIFY_PASSCODE") {
    const entered = String(body.passcode || "").trim();
    const actual = String(signer.accessPasscode || signer.request.accessPasscode || "").trim();
    if (!actual || entered.toLowerCase() === actual.toLowerCase()) {
      await prisma.signer.update({
        where: { id: signer.id },
        data: { passcodeVerifiedAt: new Date() },
      });
      const ip = getClientIp(req);
      const ua = req.headers.get("user-agent") || "";
      await prisma.auditEvent.create({
        data: {
          requestId: signer.requestId,
          signerId: signer.id,
          action: "VIEWED",
          details: `${signer.name} (${signer.role}) unlocked confidential document with verified access PIN`,
          ipAddress: ip,
          userAgent: ua,
        },
      });
      return NextResponse.json({ success: true, verified: true });
    } else {
      return NextResponse.json(
        { error: "Incorrect Access PIN. Please verify with the sender." },
        { status: 400 }
      );
    }
  }

  // Security Gate: Ensure passcode was verified before allowing final signature
  const actualPasscode = signer.accessPasscode || signer.request.accessPasscode;
  if (actualPasscode && !signer.passcodeVerifiedAt) {
    return NextResponse.json(
      { error: "Confidential document requires access PIN verification before signing." },
      { status: 403 }
    );
  }

  // Mandatory KYC Attachments validation
  const attachments = isFinalizationRetry
    ? JSON.parse(signer.attachmentsJson || "[]")
    : Array.isArray(body.attachments) ? body.attachments : [];
  const requiredList = JSON.parse(signer.request.requiredAttachmentsJson || "[]") as Array<{
    id: string;
    label: string;
    required: boolean;
  }>;
  for (const reqAtt of requiredList) {
    if (reqAtt.required) {
      const found = attachments.find((a: any) => a.id === reqAtt.id && Boolean(a.dataUrl));
      if (!found) {
        return NextResponse.json(
          { error: `Please upload required official attachment: ${reqAtt.label}` },
          { status: 400 }
        );
      }
    }
  }

  const fieldValues = (isFinalizationRetry
    ? JSON.parse(signer.fieldValuesJson || "{}")
    : body.fieldValues || {}) as Record<string, string>;
  const photoDataUrl = isFinalizationRetry
    ? signer.photoDataUrl
    : typeof body.photoDataUrl === "string" ? body.photoDataUrl : null;
  const rawSignatureDataUrl = typeof body.rawSignatureDataUrl === "string" ? body.rawSignatureDataUrl : null;
  const latitude = isFinalizationRetry ? signer.latitude : typeof body.latitude === "number" ? body.latitude : null;
  const longitude = isFinalizationRetry ? signer.longitude : typeof body.longitude === "number" ? body.longitude : null;
  const locationLabel = isFinalizationRetry ? signer.locationLabel : typeof body.locationLabel === "string" ? body.locationLabel.trim() : null;
  let locationAddress = isFinalizationRetry ? signer.locationAddress : typeof body.locationAddress === "string" ? body.locationAddress.trim() : null;
  const liveSelfieCaptured = isFinalizationRetry ? signer.selfieCapturedLive : body.liveSelfieCaptured === true;

  if (signer.request.requireSelfie && (!photoDataUrl || !liveSelfieCaptured)) {
    return NextResponse.json({ error: "This document requires a live selfie captured with the front camera before signing." }, { status: 400 });
  }
  if (signer.request.requireGps && (latitude == null || longitude == null)) {
    return NextResponse.json({ error: "This document requires GPS location permission before signing." }, { status: 400 });
  }

  // If coordinates are present but client didn't supply an address, resolve server-side
  if (!locationAddress && latitude != null && longitude != null) {
    try {
      const geo = await reverseGeocode(latitude, longitude);
      if (geo.address) locationAddress = geo.address;
    } catch {
      // ignore
    }
  }

  const allFields = JSON.parse(signer.request.fieldsJson || "[]") as DocumentField[];
  const myFields = allFields.filter((f) => f.role === signer.role);

  if (photoDataUrl) {
    for (const field of myFields) {
      if (field.type === "selfie") fieldValues[field.id] = photoDataUrl;
    }
  }

  // If signer drew signature on selfie, auto-fill any empty signature field on document
  if (rawSignatureDataUrl) {
    for (const field of myFields) {
      if ((field.type === "signature" || field.type === "initials") && !fieldValues[field.id]) {
        fieldValues[field.id] = rawSignatureDataUrl;
      }
    }
  }

  for (const field of myFields) {
    if (field.required && !String(fieldValues[field.id] || "").trim()) {
      return NextResponse.json(
        { error: `Please complete required field: ${field.label}` },
        { status: 400 }
      );
    }
  }

  const ip = getClientIp(req);
  const ua = req.headers.get("user-agent") || "";
  const now = new Date();

  if (!isFinalizationRetry) {
    const claimed = await prisma.signer.updateMany({
      where: {
        id: signer.id,
        status: { in: [...CLAIMABLE_SIGNER_STATUSES] },
        request: { is: { status: { in: [...ACTIVE_SIGNING_STATUSES] } } },
      },
      data: {
        status: "SIGNED",
        signedAt: now,
        ipAddress: ip,
        userAgent: ua,
        photoDataUrl,
        selfieCapturedLive: liveSelfieCaptured,
        latitude,
        longitude,
        locationLabel,
        locationAddress,
        locationCapturedAt: photoDataUrl || latitude != null ? now : null,
        attachmentsJson: JSON.stringify(attachments),
        fieldValuesJson: JSON.stringify(fieldValues),
      },
    });
    if (claimed.count !== 1) {
      return NextResponse.json({ error: "This signing link was already used or the request is no longer active." }, { status: 409 });
    }
  }

  if (!isFinalizationRetry) await prisma.auditEvent.create({
    data: {
      requestId: signer.requestId,
      signerId: signer.id,
      action: "SIGNED",
      details: `${signer.name} (${signer.role}) signed the document`,
      ipAddress: ip,
      userAgent: ua,
    },
  });

  // Reload all signers to determine next step or finalization
  const updatedSigners = await prisma.signer.findMany({
    where: { requestId: signer.requestId },
    orderBy: { orderIndex: "asc" },
  });

  const nextWaiting = updatedSigners.find((s) => s.status === "WAITING");
  const allSigned = updatedSigners.every((s) => s.status === "SIGNED");

  const settings = await prisma.companySettings.findUnique({
    where: { id: "default" },
  });

  if (!isFinalizationRetry && nextWaiting && signer.request.signingOrder === "SEQUENTIAL") {
    await prisma.signer.update({
      where: { id: nextWaiting.id },
      data: { status: "PENDING" },
    });
    await prisma.signatureRequest.update({
      where: { id: signer.requestId },
        data: { status: "PARTIALLY_SIGNED" },
    });

    const rawBaseUrl =
      settings?.publicBaseUrl?.trim() ||
      req.headers.get("origin") ||
      process.env.NEXT_PUBLIC_APP_URL ||
      "http://localhost:3030";
    const baseUrl = rawBaseUrl.replace(/\/+$/, "");

    await dispatchInvite({
      signerId: nextWaiting.id,
      requestId: signer.requestId,
      name: nextWaiting.name,
      email: nextWaiting.email,
      phone: nextWaiting.phone,
      channels: nextWaiting.channels.split(","),
      documentTitle: signer.request.title,
      projectName: signer.request.projectName,
      message: signer.request.message,
      signUrl: `${baseUrl}/s/${nextWaiting.token}`,
      organization: signer.request.organization,
    });
  } else if (!isFinalizationRetry && !allSigned) {
    await prisma.signatureRequest.update({
      where: { id: signer.requestId },
      data: { status: "PARTIALLY_SIGNED" },
    });
  }

  // Always generate/update the signed PDF after each signature so both parties can download immediately
  const originalBuffer = await readPdfBuffer(signer.request.originalPdfPath);
  const finalizedBuffer = await applySignaturesAndFinalizePdf({
    originalPdfBuffer: originalBuffer,
    requestId: signer.request.id,
    title: signer.request.title,
    projectName: signer.request.projectName,
    categoryLabel:
      CATEGORY_LABELS[signer.request.category as DocumentCategory] ||
      signer.request.category,
    originalHash: signer.request.originalHash,
    fields: allFields,
    signers: updatedSigners.map((s) => ({
      id: s.id,
      role: s.role,
      name: s.name,
      email: s.email,
      phone: s.phone,
      signedAt: s.signedAt,
      ipAddress: s.ipAddress,
      userAgent: s.userAgent,
      photoDataUrl: s.photoDataUrl,
      latitude: s.latitude,
      longitude: s.longitude,
      locationLabel: s.locationLabel,
      locationAddress: s.locationAddress,
      passcodeVerified: Boolean(s.passcodeVerifiedAt),
      attachments: JSON.parse(s.attachmentsJson || "[]"),
      fieldValues: JSON.parse(s.fieldValuesJson || "{}"),
    })),
    companyName: signer.request.organization?.name || settings?.companyName || "Standard e-Sign",
    companyWebsite: signer.request.organization?.website || settings?.website || "https://www.standardesign.in",
    publicBaseUrl: signer.request.organization?.publicBaseUrl || settings?.publicBaseUrl || "",
  });

  const savedSigned = await savePdfBuffer(
    "signed",
    signer.request.title,
    finalizedBuffer
  );

  if (allSigned) {
    await prisma.signatureRequest.update({
      where: { id: signer.requestId },
      data: {
        status: "COMPLETED",
        signedPdfPath: savedSigned.relativePath,
        signedHash: savedSigned.hash,
        finalizedSignerCount: updatedSigners.filter((item) => item.status === "SIGNED").length,
        completedAt: new Date(),
      },
    });

    await prisma.auditEvent.create({
      data: {
        requestId: signer.requestId,
        action: "COMPLETED",
        details: `All parties signed. Final PDF sealed (SHA-256: ${savedSigned.hash.slice(0, 16)}...)`,
      },
    });

    await sendCompletedCopiesEmail({
      documentTitle: signer.request.title,
      projectName: signer.request.projectName || "",
      recipients: updatedSigners.map((s) => ({ name: s.name, email: s.email })),
      pdfBuffer: finalizedBuffer,
      organization: signer.request.organization,
    }).catch(() => {});
  } else {
    await prisma.signatureRequest.update({
      where: { id: signer.requestId },
      data: {
        status: "PARTIALLY_SIGNED",
        signedPdfPath: savedSigned.relativePath,
        signedHash: savedSigned.hash,
        finalizedSignerCount: updatedSigners.filter((item) => item.status === "SIGNED").length,
      },
    });
  }

  return NextResponse.json({ ok: true, allSigned, recovered: isFinalizationRetry });
}

