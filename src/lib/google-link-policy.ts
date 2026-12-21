type GoogleAccount = { id: string; email: string; googleSubject: string | null };

export function canUseGoogleIdentity(account: GoogleAccount, subject: string, email: string, linkingUserId: string | null) {
  if (linkingUserId && (account.id !== linkingUserId || account.email.toLowerCase() !== email.toLowerCase())) return false;
  if (account.googleSubject) return account.googleSubject === subject;
  // Email matching alone must never attach a Google identity to a password account.
  return linkingUserId === account.id;
}
