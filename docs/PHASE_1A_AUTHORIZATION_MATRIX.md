# Phase 1A Authorization Matrix

Scope: route authorization and tenant access review for the local application. This matrix describes source behavior and is not evidence of production deployment controls.

## Role model

| Principal | Workspace access | Management access | Platform access |
|---|---|---|---|
| Owner | Workspace resources | Workspace settings, billing, team management, template/request deletion | None unless separately assigned platform role |
| Admin | Workspace resources | Workspace settings, billing, team management, template/request deletion | None unless separately assigned platform role |
| Member | Workspace document workflow and records | No settings, billing or template mutation | None |
| Platform super-admin | Global resources through explicit admin/resource paths | Platform administration; resource access bypass where route permits | `/api/admin/*` and platform inquiries |
| Guest signer | Only the signer and request addressed by a high-entropy bearer token | No workspace administration | None |
| Public/provider/service | Only the listed public endpoint or authenticated callback operation | None | None |

`getSessionUser()` verifies the signed session, compares `sessionVersion`, and reloads user memberships from Prisma on each call. The active organization and membership roles therefore come from current database state for each request. Member-accessible document actions are preserved; ambiguous role policy is called out below.

## Route inventory

| Endpoint / method | Class | Resource and auth / scope | Required role or permission | Mechanism and correction | Tests |
|---|---|---|---|---|---|
| `GET /api/account/profile` | Workspace-authenticated | Current user's profile | Any signed-in user; own record only | Uses session user ID | Unit/security auth tests; no route integration test |
| `PATCH /api/account/profile` | Workspace-authenticated | Current user's profile/password | Any signed-in user; own record only | Uses session user ID | No route-level coverage found |
| `POST /api/account/onboarding` | Workspace-authenticated | Current user and active workspace | Signed-in user; own user and active workspace | Uses fresh session identity; no body-supplied target IDs | No route-level coverage found |
| `GET /api/admin` | Platform-admin | Platform-wide organizations/users/metrics | Platform super-admin | Central `isPlatformSuperAdmin()` guard | No route-level coverage found |
| `PATCH /api/admin` | Platform-admin | Organization plan/status/notes, user password | Platform super-admin | Same central guard; target membership checked for password reset | No route-level coverage found |
| `POST /api/admin` | Platform-admin | Platform user/workspace provisioning and role assignment | Platform super-admin | Same central guard; super-admin role assignment remains privileged | No route-level coverage found |
| `DELETE /api/admin` | Platform-admin | Organization deletion | Platform super-admin; root organization protected | Same central guard | No route-level coverage found |
| `GET /api/admin/contact-inquiries` | Platform-admin | Contact inquiry records | Platform super-admin | Central `isPlatformSuperAdmin()` guard | No route-level coverage found |
| `POST /api/auth/login` | Authentication | Credential sign-in | Public; credentials required | Password hash verification, session cookie | Session token tests; login route not integration-tested here |
| `POST /api/auth/signup` | Authentication | Account/workspace creation | Public; validated signup | Creates own org and owner membership | No route-level coverage found |
| `POST /api/auth/logout` | Authentication | Current session | Public/idempotent | Clears cookie | No route-level coverage found |
| `GET /api/auth/me` | Workspace-authenticated | Current user session | Signed-in user | Fresh `getSessionUser()` | No route-level coverage found |
| `GET /api/auth/google/start` | Authentication / account linking | OAuth start | Public sign-in; active session required for `link=1` | State cookie; link flow checks session | Google link policy unit/security tests; route not integration-tested here |
| `GET /api/auth/google/callback` | Authentication / provider callback | OAuth callback / account link | Provider code plus state cookie; active session for linking | State check and provider identity policy | Google link policy tests; no provider callback integration test |
| `POST /api/auth/recovery/request` | Authentication | Account recovery challenge | Public; email input | Non-enumerating response; bounded per-email issue count | Auth security unit tests; delivery not tested here |
| `POST /api/auth/recovery/verify` | Authentication | Account recovery challenge | Public; valid OTP | Hash comparison and attempt/expiry conditions | Auth security unit tests; no route integration test |
| `POST /api/auth/recovery/reset` | Authentication | Account password reset | Public; signed reset authorization | Conditional single-use challenge consume | Auth security unit tests; no route integration test |
| `GET /api/organizations` | Workspace-authenticated | Active workspace and membership list | Active workspace member | Queries active organization | No route-level coverage found |
| `POST /api/organizations` | Workspace-authenticated | Switch/create workspace; invite/remove member | Member may switch among current memberships/create own org; owner/admin may invite/remove | Membership is freshly loaded; target membership is checked against active org | Unit role-helper tests; no route integration test |
| `GET /api/settings` | Workspace-authenticated | Workspace settings/team | Owner/admin in active workspace | Fresh `activeOrgRole`, centralized `canManageOrganization()` | No route-level coverage found |
| `PATCH /api/settings` | Workspace-authenticated | Workspace settings/team mutation | Owner/admin; membership rechecked for add-user | Fresh session role and DB membership | No route-level coverage found |
| `GET /api/templates` | Workspace-authenticated | Active workspace templates | Any active workspace member | Query is constrained to active organization | Unit tenant-policy coverage; no route integration test |
| `POST /api/templates` | Workspace-authenticated | Create template in active workspace | Any active workspace member (existing behavior preserved) | Active org from session | No route-level coverage found |
| `GET /api/templates/[id]` | Workspace-authenticated | Template metadata | Member of template organization; super-admin allowed | `organizationScopeFilter()`; foreign ID returns 404 | Unit tenant-policy test; handler integration pending |
| `PATCH /api/templates/[id]` | Workspace-authenticated | Template mutation | Owner/admin of target organization; super-admin allowed | Tenant-scoped lookup plus centralized target-org role check | Unit policy test; handler integration pending |
| `DELETE /api/templates/[id]` | Workspace-authenticated | Template deletion/unlink requests | Owner/admin of target organization; super-admin allowed | Tenant-scoped lookup plus centralized target-org role check | Unit policy test; handler integration pending |
| `GET /api/templates/[id]/pdf` | Workspace-authenticated | Template PDF | Member of template organization; super-admin allowed | Tenant-scoped resource query before storage read; foreign ID returns 404 | Unit tenant-policy test; handler integration pending |
| `GET /api/requests` | Workspace-authenticated | Active workspace requests/signers | Any active workspace member | Query constrained to active organization | Existing signer state unit tests; no route-level auth test |
| `POST /api/requests` | Workspace-authenticated | Create/send request from tenant template | Any active workspace member; template must be in active org | Template query includes active organization | Existing signing recovery tests; no complete route auth matrix test |
| `GET /api/requests/[id]` | Workspace-authenticated | Request, signers and audit records | Member of request organization; super-admin allowed | Tenant-scoped resource lookup; foreign ID returns 404 | Unit tenant-policy test; handler integration pending |
| `PATCH /api/requests/[id]` | Workspace-authenticated | Cancel request | Any member of request organization; super-admin allowed | Tenant-scoped lookup; status compare-and-set retained | Signing state unit tests; no route auth test |
| `DELETE /api/requests/[id]` | Workspace-authenticated | Draft request deletion | Owner/admin membership; draft only | Tenant-scoped lookup, direct current membership check, conditional delete | Unit role tests; no handler integration test |
| `GET /api/requests/[id]/pdf` | Workspace-authenticated | Original/signed/certificate PDF | Member of request organization; super-admin allowed | Tenant-scoped request lookup before storage read; foreign ID returns 404 | Unit tenant-policy test; PDF authorization integration pending |
| `POST /api/pdf-editor` | Workspace-authenticated | PDF editing; optional template creation | Any signed-in member of active organization (preserved) | Active org used for saved template | No route-level coverage found |
| `GET /api/sign/[token]` | Guest signing | Signer/request addressed by token | Valid signer bearer token; no workspace login | Token lookup; request and signer state checks | Signing state unit/recovery tests; route-level guest authorization test pending |
| `POST /api/sign/[token]` | Guest signing | Passcode, signing, decline/reassign workflow | Valid signer token and applicable signer state/passcode | Token lookup and conditional signer claim | State unit/recovery tests; broad guest flow integration required |
| `GET /api/sign/[token]/pdf` | Guest signing | Signer-facing PDF | Valid signer token; passcode gate if configured | Token and request-state checks | No dedicated token/PDF authorization test found |
| `GET /api/billing/history` | Workspace-authenticated | Workspace billing history | Owner/admin | Now checks active membership role from fresh session | Role helper unit tests; handler integration pending |
| `POST /api/billing/create-subscription` | Workspace-authenticated | Subscription/top-up/downgrade | Owner/admin | Central `canManageOrganization()` using fresh active membership role | No route-level coverage found |
| `GET /api/billing/invoice/[txId]` | Workspace-authenticated | Invoice HTML | Owner/admin and transaction in active organization | Owner/admin gate plus tenant-scoped `findFirst`; foreign invoice returns 404 | No route-level coverage found |
| `GET /api/notifications` | Workspace-authenticated | Active organization signing activity | Any active workspace member (preserved) | Query constrained through request organization | No route-level coverage found |
| `POST /api/notifications` | Workspace-authenticated | Mark active org notifications read | Any active workspace member (preserved) | Update constrained through request organization | No route-level coverage found |
| `GET /api/verify` | Public verification | Hash/request verification metadata | Public by design | Hash/request lookup; no workspace session | Digest helper unit test; public privacy/abuse tests pending |
| `POST /api/verify` | Public verification | Uploaded PDF/hash verification | Public by design; upload size cap | Recomputes SHA-256; no tenant session | Digest helper unit test; public route integration pending |
| `POST /api/contact` | Public | Contact inquiry submission | Public by design | Input validation; no auth | No route test; abuse/rate-limit risk remains outside 1A |
| `GET /api/geocode` | Public utility | Reverse geocode coordinates | Public by design | Input parsing; no auth | No route test; abuse/rate-limit risk remains outside 1A |
| `GET /api/health` | Internal/public health | Database health and storage mode | Public operational health endpoint | No auth | No route test |
| `GET /api/cron/reminders` | Internal service | Reminder/expiry job | CRON bearer secret | Constant-time secret comparison; delegates to POST | No route-level test found |
| `POST /api/cron/reminders` | Internal service | Reminder/expiry job | CRON bearer secret | Constant-time secret comparison | No route-level test found |
| `GET /api/webhooks/whatsapp` | Provider callback | Meta webhook challenge | Exact configured verification token | Provider challenge validation | No provider callback test found |
| `POST /api/webhooks/whatsapp` | Provider callback | Delivery/read receipts | Valid Meta HMAC signature | HMAC check and organization/phone matching | Existing source hardening; no route integration test |
| `POST /api/webhooks/razorpay` | Provider callback | Payment/subscription events | Valid Razorpay HMAC signature | Constant-time HMAC validation and idempotent transaction ledger | No webhook integration test found |

## Remaining review items

- API-level positive and negative tests for each protected route are still needed. The current unit tests prove policy helpers, not all handler responses.
- Template creation, PDF editor access, notifications visibility, request cancellation, and workspace creation remain available to members as existing product behavior. Revisit only if product policy changes.
- Rate limiting, CSRF review, external provider behavior, webhook replay/idempotency under concurrency, and production proxy configuration are outside the role/tenant hardening implemented here.
- Guest signing and public verification remain intentionally unauthenticated by workspace cookie; their bearer-token/public access semantics require separate testing and are not changed in this phase.
