import nodemailer from "nodemailer";
import { prisma } from "./prisma";

interface SendMailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

interface ResolvedSmtpConfig {
  source: "ENV" | "COMPANY_SETTINGS" | "ORGANIZATION";
  host: string;
  port: number;
  user: string;
  pass: string;
  from: string;
}

function cleanEnvValue(value: string | undefined | null): string {
  const trimmed = String(value ?? "").trim();
  if (
    trimmed.length >= 2 &&
    ((trimmed.startsWith('"') && trimmed.endsWith('"')) ||
      (trimmed.startsWith("'") && trimmed.endsWith("'")))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

async function resolveSmtpConfig(): Promise<ResolvedSmtpConfig | null> {
  // 1. Prefer complete .env credentials so stale DB rows never silently override valid live SMTP.
  const envHost = cleanEnvValue(process.env.SMTP_HOST);
  const envPort = Number(cleanEnvValue(process.env.SMTP_PORT) || 465);
  const envUser = cleanEnvValue(process.env.SMTP_USER);
  const envPass = cleanEnvValue(process.env.SMTP_PASS);
  const envFrom = cleanEnvValue(process.env.SMTP_FROM);

  if (envHost && envUser && envPass) {
    return {
      source: "ENV",
      host: envHost,
      port: envPort,
      user: envUser,
      pass: envPass,
      from: envFrom || `Standard eSignature <${envUser}>`,
    };
  }

  // 2. Fallback to platform CompanySettings (complete tuple only — never mix fields across sources).
  const settings = await prisma.companySettings
    .findUnique({ where: { id: "default" } })
    .catch(() => null);

  if (settings?.smtpHost && settings?.smtpUser && settings?.smtpPass) {
    const dbUser = settings.smtpUser.trim();
    return {
      source: "COMPANY_SETTINGS",
      host: settings.smtpHost.trim(),
      port: Number(settings.smtpPort || 465),
      user: dbUser,
      pass: settings.smtpPass.trim(),
      from: (settings.smtpFrom || "").trim() || `${settings.companyName || "Standard eSignature"} <${dbUser}>`,
    };
  }

  // 3. Fallback to most recently updated Organization with complete SMTP credentials.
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
    const orgUser = fallbackOrg.smtpUser.trim();
    return {
      source: "ORGANIZATION",
      host: fallbackOrg.smtpHost.trim(),
      port: Number(fallbackOrg.smtpPort || 465),
      user: orgUser,
      pass: fallbackOrg.smtpPass.trim(),
      from: (fallbackOrg.smtpFrom || "").trim() || `${fallbackOrg.name || "Standard eSignature"} <${orgUser}>`,
    };
  }

  return null;
}

function buildTransport(cfg: ResolvedSmtpConfig, authMethod?: "LOGIN") {
  const isSecure = cfg.port === 465;
  return nodemailer.createTransport({
    host: cfg.host,
    port: cfg.port,
    secure: isSecure,
    requireTLS: cfg.port === 587,
    ...(authMethod ? { authMethod } : {}),
    auth: {
      user: cfg.user,
      pass: cfg.pass,
    },
    tls: {
      minVersion: "TLSv1.2",
    },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });
}

export async function sendPlatformEmail(opts: SendMailOptions): Promise<{
  sent: boolean;
  reason?: string;
}> {
  const cfg = await resolveSmtpConfig();
  if (!cfg) {
    return {
      sent: false,
      reason: "SMTP_NOT_CONFIGURED: Missing SMTP_HOST, SMTP_USER, or SMTP_PASS in .env or database.",
    };
  }

  const plainText =
    opts.text ||
    opts.html
      .replace(/<style[\s\S]*?<\/style>/gi, "")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim();

  const mailOptions = {
    from: cfg.from,
    to: opts.to,
    subject: opts.subject,
    text: plainText,
    html: opts.html,
  };

  try {
    const transporter = buildTransport(cfg);
    await transporter.sendMail(mailOptions);
    return { sent: true };
  } catch (err) {
    const firstErr = err as { code?: string; responseCode?: number; command?: string; message?: string };

    // Hostinger and some SMTP relays reject PLAIN auth; retry once with explicit LOGIN auth.
    if (firstErr?.code === "EAUTH" || firstErr?.responseCode === 535) {
      try {
        const retryTransporter = buildTransport(cfg, "LOGIN");
        await retryTransporter.sendMail(mailOptions);
        return { sent: true };
      } catch (retryErr) {
        const rErr = retryErr as { code?: string; responseCode?: number; command?: string; message?: string };
        const detail = [
          rErr?.code ? `code=${rErr.code}` : "",
          rErr?.responseCode ? `responseCode=${rErr.responseCode}` : "",
          rErr?.command ? `command=${rErr.command}` : "",
          rErr?.message || "Failed to send SMTP email",
        ]
          .filter(Boolean)
          .join(" ");
        console.error(
          "SMTP_SEND_ERROR:",
          detail,
          `(source=${cfg.source} host=${cfg.host} port=${cfg.port} secure=${cfg.port === 465} user=${cfg.user} authMethod=LOGIN)`
        );
        return { sent: false, reason: detail };
      }
    }

    const detail = [
      firstErr?.code ? `code=${firstErr.code}` : "",
      firstErr?.responseCode ? `responseCode=${firstErr.responseCode}` : "",
      firstErr?.command ? `command=${firstErr.command}` : "",
      firstErr?.message || "Failed to send SMTP email",
    ]
      .filter(Boolean)
      .join(" ");
    console.error(
      "SMTP_SEND_ERROR:",
      detail,
      `(source=${cfg.source} host=${cfg.host} port=${cfg.port} secure=${cfg.port === 465} user=${cfg.user})`
    );
    return { sent: false, reason: detail };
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
