export interface OrganizationScopedUser {
  role: string;
  organizations: Array<{ id: string; role?: string }>;
}

/** Checks that an authenticated account is a member of the target organization. */
export function userCanAccessOrganization(user: OrganizationScopedUser, organizationId: string): boolean {
  return user.role === "SUPER_ADMIN" || user.organizations.some((organization) => organization.id === organizationId);
}

/** Adds a tenant predicate to resource lookups so foreign identifiers behave as not found. */
export function organizationScopeFilter(user: OrganizationScopedUser): { organizationId: { in: string[] } } | Record<string, never> {
  if (user.role === "SUPER_ADMIN") return {};
  return { organizationId: { in: user.organizations.map((organization) => organization.id) } };
}

/** Workspace management follows the membership role, never the platform user label. */
export function canManageOrganization(membershipRole: string | null | undefined): boolean {
  return membershipRole === "OWNER" || membershipRole === "ADMIN";
}

/** Workspace managers are determined by their role in the target workspace. */
export function canManageOrganizationForUser(user: OrganizationScopedUser, organizationId: string): boolean {
  if (user.role === "SUPER_ADMIN") return true;
  const membership = user.organizations.find((organization) => organization.id === organizationId);
  return canManageOrganization(membership?.role);
}

export function isPlatformSuperAdmin(user: { role: string } | null | undefined): boolean {
  return user?.role === "SUPER_ADMIN";
}
