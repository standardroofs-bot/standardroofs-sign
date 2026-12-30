export function isPlatformOwner(user: { role?: string | null; email?: string | null } | null | undefined): boolean {
  if (!user) return false;
  if (String(user.role || "").toUpperCase() === "SUPER_ADMIN") return true;
  const ownerEmail = String(process.env.PLATFORM_OWNER_EMAIL || "").trim().toLowerCase();
  if (!ownerEmail) return false;
  return String(user.email || "").trim().toLowerCase() === ownerEmail;
}
