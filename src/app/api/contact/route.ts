import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const text = (value: unknown, max: number) => typeof value === "string" ? value.trim().slice(0, max) : "";
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = text(body.name, 120);
    const email = text(body.email, 254).toLowerCase();
    const company = text(body.company, 160);
    const phone = text(body.phone, 32);
    const topic = text(body.topic, 100) || "Enterprise inquiry";
    const message = text(body.message, 4000);
    if (!name || !emailPattern.test(email) || message.length < 10) {
      return NextResponse.json({ error: "Add your name, a valid email and a message of at least 10 characters." }, { status: 400 });
    }
    await prisma.contactInquiry.create({ data: { name, email, company, phone, topic, message } });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "We could not save your inquiry. Please try again." }, { status: 500 });
  }
}
