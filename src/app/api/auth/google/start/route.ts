import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { getSessionUser } from "@/lib/auth";

export async function GET(req: Request) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) return NextResponse.redirect(new URL("/login?error=google-unconfigured", req.url));
  const link = new URL(req.url).searchParams.get("link") === "1";
  if (link && !(await getSessionUser())) return NextResponse.redirect(new URL("/login", req.url));
  const state = crypto.randomBytes(32).toString("base64url");
  const redirectUri = new URL("/api/auth/google/callback", process.env.NEXT_PUBLIC_APP_URL || req.url).toString();
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.searchParams.set("client_id", clientId);
  url.searchParams.set("redirect_uri", redirectUri);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", "openid email profile");
  url.searchParams.set("state", state);
  url.searchParams.set("prompt", "select_account");
  const response = NextResponse.redirect(url);
  response.cookies.set("sr_google_state", state, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/api/auth/google", maxAge: 600 });
  response.cookies.set("sr_google_link", link ? state : "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/api/auth/google", maxAge: link ? 600 : 0 });
  return response;
}
