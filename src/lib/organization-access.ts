export interface OrganizationScopedUser {
  role: string;
  organizations: Array<{ id: string }>;
}

/** Checks that an authenticated account is a member of the target organization. */
export function userCanAccessOrganization(user: OrganizationScopedUser, organizationId: string): boolean {
  return user.role === "SUPER_ADMIN" || user.organizations.some((organization) => organization.id === organizationId);
}
