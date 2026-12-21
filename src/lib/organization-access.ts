export interface OrganizationScopedUser {
  role: string;
  organizations: Array<{ id: string }>;
}

/** Checks that an authenticated account is a member of the target organization. */
export function userCanAccessOrganization(user: OrganizationScopedUser, organizationId: string): boolean {
  return user.role === "SUPER_ADMIN" || user.organizations.some((organization) => organization.id === organizationId);
}

/** Workspace management follows the membership role, never the platform user label. */
export function canManageOrganization(membershipRole: string | null | undefined): boolean {
  return membershipRole === "OWNER" || membershipRole === "ADMIN";
}
