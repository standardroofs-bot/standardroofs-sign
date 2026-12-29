import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sendPlatformEmail } from "@/lib/mailer";

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user || !user.activeOrg) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const requestedPlan = String(body.planName || body.planTier || "Business").trim().slice(0, 60);
  const billingCycle = body.billingCycle === "yearly" ? "yearly" : "monthly";
  const note = String(body.note || "").trim().slice(0, 1000);

  await prisma.contactInquiry.create({
    data: {
      name: user.name,
      email: user.email,
      company: user.activeOrg.name,
      phone: "",
      topic: `Plan Upgrade Request: ${requestedPlan} (${billingCycle})`,
      message:
        note ||
        `Workspace "${user.activeOrg.name}" (${user.activeOrg.id}) requested upgrade to ${requestedPlan} (${billingCycle}).`,
      status: "NEW",
    },
  });

  await sendPlatformEmail({
    to: "info@standardesignature.com",
    subject: `Upgrade Request: ${user.activeOrg.name} → ${requestedPlan} (${billingCycle})`,
    html: `<p><strong>Workspace:</strong> ${user.activeOrg.name} (${user.activeOrg.id})</p>
      <p><strong>Requested by:</strong> ${user.name} (${user.email})</p>
      <p><strong>Plan:</strong> ${requestedPlan} (${billingCycle})</p>
      ${note ? `<p><strong>Note:</strong> ${note}</p>` : ""}`,
  }).catch(() => {});

  return NextResponse.json({
    ok: true,
    message:
      "Upgrade request received! Our team has been notified at info@standardesignature.com and will activate your plan shortly.",
  });
}
