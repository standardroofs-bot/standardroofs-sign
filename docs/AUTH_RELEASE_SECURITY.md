# Standard eSignature release security

## Exposed administrator credential

Treat the credential shown on the old public login page as compromised. The candidate removes the public panel and fixed seed defaults. The live account and sessions have not been changed.

1. Identify the affected account through a trusted administrative channel and confirm a separate secure administrator access path.
2. With explicit owner authorization, rotate or disable only that account. Verify the deployed session mechanism before revoking sessions: incrementing `sessionVersion` works only when the running application checks it. If it does not, agree on the supported targeted revocation method first.
3. Review authentication and administrator activity logs privately for unexpected access. Record the time and outcome without sharing credentials or customer data.
4. Verify the old credential and affected sessions no longer work, secure administrator access still works, and the public login contains no credential panel.

## Google and email configuration

Set `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `NEXT_PUBLIC_APP_URL`, `APP_SECRET`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, and `SMTP_FROM` privately in the Standard eSign environment. Keep the existing production `APP_SECRET`; verify privately that it meets the candidate's 32-byte minimum. Do not replace it without reviewing session impact.

Register `https://standardesignature.com/api/auth/google/callback` and retain `http://localhost:3032/api/auth/google/callback` for local testing. Set `NEXT_PUBLIC_APP_URL` before building each environment. For SMTP, use the provider's authenticated host, port and verified sender; keep values in a protected environment file or secret store. Test delivery with a dedicated account. Do not paste values into chat.

Existing password accounts must sign in first, then use Settings → Link Google account with the same email. Email matching alone cannot authorize linking. Real Google identity acceptance and production SMTP delivery still require owner testing.
