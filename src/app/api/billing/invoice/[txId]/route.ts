import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { escapeHtml } from "@/lib/html";
import { canManageOrganization } from "@/lib/organization-access";

export async function GET(
  _req: Request,
  context: { params: Promise<{ txId: string }> }
) {
  const user = await getSessionUser();
  if (!user || !user.activeOrg) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!canManageOrganization(user.activeOrgRole)) {
    return NextResponse.json({ error: "Only organization owners and admins can view invoices." }, { status: 403 });
  }

  const { txId } = await context.params;
  const tx = await prisma.creditTransaction.findFirst({
    where: { id: txId, organizationId: user.activeOrg.id },
    include: {
      organization: {
        select: { name: true, email: true, address: true, gstin: true, planTier: true },
      },
    },
  });

  if (!tx) {
    return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
  }

  const invoiceNo = `INV-${tx.createdAt.getFullYear()}-${tx.id.slice(-8).toUpperCase()}`;
  const issuedDate = tx.createdAt.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  const isPurchase =
    tx.type === "SUBSCRIPTION_RENEWAL" || tx.type === "TOP_UP_PURCHASE";
  const badgeLabel = isPurchase
    ? "PAID"
    : tx.type === "CREDIT_REFUND"
    ? "REFUND"
    : tx.type === "INITIAL_GRANT"
    ? "GRANT"
    : tx.amount < 0
    ? "USAGE"
    : "CREDIT";
  const formattedAmount = tx.amount > 0 ? `+${tx.amount}` : String(tx.amount);

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(invoiceNo)} — Standard eSignature Invoice</title>
  <style>
    body { font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; color: #0f172a; margin: 0; padding: 40px; background: #f8fafc; }
    .card { max-width: 760px; margin: 0 auto; background: #fff; border: 1px solid #dbe5f4; border-radius: 16px; padding: 40px; box-shadow: 0 12px 30px rgba(15, 23, 42, 0.05); }
    .top { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 1px solid #e2e8f0; padding-bottom: 24px; margin-bottom: 28px; }
    .brand { font-size: 22px; font-weight: 800; letter-spacing: -0.04em; color: #0f172a; }
    .brand span { color: #1557ee; }
    .badge { display: inline-block; padding: 5px 12px; border-radius: 999px; background: #dcfce7; color: #166534; font-size: 12px; font-weight: 700; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-bottom: 28px; font-size: 14px; line-height: 1.6; }
    .label { font-size: 11px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: #64748b; margin-bottom: 4px; }
    table { width: 100%; border-collapse: collapse; margin: 20px 0 28px; font-size: 14px; }
    th, td { text-align: left; padding: 14px 12px; border-bottom: 1px solid #e2e8f0; }
    th { background: #f1f5f9; font-size: 12px; text-transform: uppercase; letter-spacing: 0.06em; color: #475569; }
    .right { text-align: right; }
    .foot { font-size: 12px; color: #64748b; border-top: 1px solid #e2e8f0; padding-top: 18px; display: flex; justify-content: space-between; align-items: center; }
    .print-btn { padding: 9px 18px; border-radius: 999px; border: 0; background: #1557ee; color: #fff; font-weight: 600; cursor: pointer; }
    @media print { body { background: #fff; padding: 0; } .card { border: 0; box-shadow: none; } .print-btn { display: none; } }
  </style>
</head>
<body>
  <div class="card">
    <div class="top">
      <div>
        <div class="brand">Standard <span>eSignature</span></div>
        <div style="font-size:13px;color:#64748b;margin-top:6px;">Payment Receipt &amp; Credit Statement</div>
      </div>
      <div style="text-align:right;">
        <div class="label">Invoice Number</div>
        <div style="font-size:16px;font-weight:700;margin-bottom:8px;">${escapeHtml(invoiceNo)}</div>
        <span class="badge">${escapeHtml(badgeLabel)}</span>
      </div>
    </div>

    <div class="grid">
      <div>
        <div class="label">Billed To</div>
        <strong>${escapeHtml(tx.organization.name)}</strong><br/>
        ${escapeHtml(tx.organization.email || "")}<br/>
        ${escapeHtml(tx.organization.address || "")}
        ${tx.organization.gstin ? `<br/>GSTIN: ${escapeHtml(tx.organization.gstin)}` : ""}
      </div>
      <div style="text-align:right;">
        <div class="label">Issued Date</div>
        <strong>${escapeHtml(issuedDate)}</strong><br/>
        <div class="label" style="margin-top:10px;">Reference ID</div>
        <span style="font-family:monospace;font-size:12px;">${escapeHtml(tx.referenceId || tx.id)}</span>
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th>Description</th>
          <th>Type</th>
          <th class="right">Credits</th>
          <th class="right">Balance After</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>${escapeHtml(tx.description || "Standard eSignature Credits")}</td>
          <td>${escapeHtml(tx.type.replaceAll("_", " "))}</td>
          <td class="right"><strong>${escapeHtml(formattedAmount)}</strong></td>
          <td class="right">${tx.balanceAfter}</td>
        </tr>
      </tbody>
    </table>

    <div class="foot">
      <span>This is a computer-generated receipt from Standard eSignature (standardesignature.com).</span>
      <button class="print-btn" onclick="window.print()">Print / Save PDF</button>
    </div>
  </div>
</body>
</html>`;

  return new NextResponse(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
