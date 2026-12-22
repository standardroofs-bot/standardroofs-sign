import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { getSessionUser } from "@/lib/auth";
import { getPublicOrigin } from "@/lib/public-origin";

export async function GET(req: Request) {
  const publicOrigin = getPublicOrigin(req);
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  if (!clientId) {
    console.error("[GOOGLE_OAUTH_ERROR] start_missing_client_id", JSON.stringify({ status: 500, errorCode: "missing_client_id", message: publicOrigin }));
    return NextResponse.redirect(new URL("/login?error=google-unconfigured", publicOrigin));
  }
  const link = new URL(req.url).searchParams.get("link") === "1";
  if (link && !(await getSessionUser())) return NextResponse.redirect(new URL("/login", publicOrigin));
  const state = crypto.randomBytes(32).toString("base64url");
  const redirectUri = new URL("/api/auth/google/callback", publicOrigin).toString().replace(/\/+$/, "");
  console.info("[google-oauth] start_redirect", { publicOrigin, redirectUri, link });
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.searchParams.set("client_id", clientId);
  url.searchParams.set("redirect_uri", redirectUri);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", "openid email profile");
  url.searchParams.set("state", state);
  url.searchParams.set("prompt", "select_account");
  const response = NextResponse.redirect(url);
  response.cookies.set("sr_google_state", state, { httpOnly: true, secure: publicOrigin.startsWith("https://"), sameSite: "lax", path: "/api/auth/google", maxAge: 600 });
  response.cookies.set("sr_google_link", link ? state : "", { httpOnly: true, secure: publicOrigin.startsWith("https://"), sameSite: "lax", path: "/api/auth/google", maxAge: link ? 600 : 0 });
  return response;
}
