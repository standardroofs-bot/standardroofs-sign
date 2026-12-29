import nodemailer from "nodemailer";
import { prisma } from "./prisma";

interface SendMailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export async function sendPlatformEmail(opts: SendMailOptions): Promise<{
  sent: boolean;
  reason?: string;
}> {
  const settings = await prisma.companySettings
    .findUnique({ where: { id: "default" } })
    .catch(() => null);

  let host = settings?.smtpHost || process.env.SMTP_HOST || "";
  let port = settings?.smtpPort || Number(process.env.SMTP_PORT || 587);
  let user = settings?.smtpUser || process.env.SMTP_USER || "";
  let pass = settings?.smtpPass || process.env.SMTP_PASS || "";
  let from =
    settings?.smtpFrom ||
    process.env.SMTP_FROM ||
    `${settings?.companyName || "Standard eSignature"} <info@standardroofs.in>`;

  // Fallback: if CompanySettings & env SMTP are empty, use any active Organization's configured SMTP
  if (!host || !user || !pass) {
    const fallbackOrg = await prisma.organization
      .findFirst({
        where: {
          smtpHost: { not: "" },
          smtpUser: { not: "" },
          smtpPass: { not: "" },
        },
        orderBy: { updatedAt: "desc" },
        select: {
          name: true,
          smtpHost: true,
          smtpPort: true,
          smtpUser: true,
          smtpPass: true,
          smtpFrom: true,
        },
      })
      .catch(() => null);

    if (fallbackOrg) {
      host = fallbackOrg.smtpHost;
      port = fallbackOrg.smtpPort || 587;
      user = fallbackOrg.smtpUser;
      pass = fallbackOrg.smtpPass;
      from = fallbackOrg.smtpFrom || `${fallbackOrg.name || "Standard eSignature"} <${fallbackOrg.smtpUser}>`;
    }
  }

  if (!host || !user || !pass) {
    return {
      sent: false,
      reason: "SMTP not configured — set SMTP_HOST/SMTP_USER/SMTP_PASS in .env or Workspace Settings.",
    };
  }

  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
    });

    const plainText =
      opts.text ||
      opts.html
        .replace(/<style[\s\S]*?<\/style>/gi, "")
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim();

    await transporter.sendMail({
      from,
      to: opts.to,
      subject: opts.subject,
      text: plainText,
      html: opts.html,
    });
    return { sent: true };
  } catch (err) {
    return {
      sent: false,
      reason: err instanceof Error ? err.message : "Failed to send SMTP email",
    };
  }
}

export function buildInviteEmailHtml(params: {
  companyName: string;
  signerName: string;
  documentTitle: string;
  projectName: string;
  message: string;
  signUrl: string;
}) {
  return `
  <div style="font-family:Segoe UI,Arial,sans-serif;max-width:600px;margin:0 auto;border:1px solid #e2e8f0;border-radius:10px;overflow:hidden;">
    <div style="background:#0f172a;padding:20px 24px;border-bottom:4px solid #c2410c;">
      <h1 style="margin:0;color:#ffffff;font-size:20px;">${params.companyName}</h1>
      <p style="margin:4px 0 0;color:#cbd5e1;font-size:13px;">Document Signature Request</p>
    </div>
    <div style="padding:24px;background:#ffffff;color:#0f172a;">
      <p style="margin-top:0;">Hello <strong>${params.signerName}</strong>,</p>
      <p>You have been requested to review and electronically sign:</p>
      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:14px 16px;margin:16px 0;">
        <div style="font-weight:700;font-size:15px;">${params.documentTitle}</div>
        ${params.projectName ? `<div style="color:#475569;font-size:13px;margin-top:4px;">Project: ${params.projectName}</div>` : ""}
      </div>
      ${params.message ? `<p style="color:#334155;font-size:14px;">${params.message}</p>` : ""}
      <div style="margin:24px 0;">
        <a href="${params.signUrl}" style="display:inline-block;background:#c2410c;color:#ffffff;text-decoration:none;font-weight:600;padding:12px 24px;border-radius:8px;">
          Review &amp; Sign Document
        </a>
      </div>
      <p style="font-size:12px;color:#64748b;">Or open this link: <a href="${params.signUrl}">${params.signUrl}</a></p>
    </div>
  </div>`;
}
