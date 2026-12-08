# ERozet Executive Search — Security Specification

## 1. Data Invariants
1. **Confidential Enquiry Isolation**: `enquiries` documents contain PII (`fullName`, `email`, `message`). Public visitors may ONLY create new enquiries with initial status `'unread'`; they can never `get`, `list`, `update`, or `delete` any enquiry.
2. **Strict Schema & Volumetric Bounds**: All `enquiries` writes enforce exact allowed/required keys, valid email format, explicit `privacyConsent == true`, allowed category enum, bounded string lengths, and server-side timestamps (`request.time`).
3. **Verified Administrator Access**: Only verified Google-authenticated administrator accounts matching Elizabeth Rozet's authorized emails (`elizabethrozet392@gmail.com` or `rozetexecutivesearch@gmail.com` with `email_verified == true`) or an explicit `/admins/{uid}` record may read/manage enquiries or update `site_content`.
4. **Immutable Creation Metadata**: `createdAt` on enquiries cannot be forged on creation (`== request.time`) and cannot be altered on update (`incoming().createdAt == existing().createdAt`).
5. **No Blanket Public List on Admins**: `/admins` collection cannot be listed by non-admins.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Shadow Field Injection on Enquiry Create**: Adding `{ isVerified: true, role: "admin" }` to `/enquiries/{id}` create -> MUST return `PERMISSION_DENIED`.
2. **Status Spoofing on Enquiry Create**: Submitting `{ status: "read" }` or `{ status: "archived" }` on create -> MUST return `PERMISSION_DENIED`.
3. **Consent Bypass on Enquiry Create**: Submitting `{ privacyConsent: false }` -> MUST return `PERMISSION_DENIED`.
4. **Oversized Payload / Denial of Wallet**: Submitting a 10,000-char `message` or 500-char `enquiryId` -> MUST return `PERMISSION_DENIED`.
5. **Timestamp Forgery on Enquiry Create**: Submitting a client-forged `createdAt` in the past instead of `request.time` -> MUST return `PERMISSION_DENIED`.
6. **Unauthorized Enquiry Read (`get`)**: Non-admin user (or unauthenticated user) reading `/enquiries/{id}` -> MUST return `PERMISSION_DENIED`.
7. **Unauthorized Enquiry List (`list`)**: Non-admin user listing `/enquiries` -> MUST return `PERMISSION_DENIED`.
8. **Unauthorized Enquiry Update (`update`)**: Non-admin user marking an enquiry as `read` -> MUST return `PERMISSION_DENIED`.
9. **Email Spoofing Attack**: User with `email: "elizabethrozet392@gmail.com"` and `email_verified: false` attempting admin read -> MUST return `PERMISSION_DENIED`.
10. **Self-Assigned Admin Escalation**: Non-admin user creating `/admins/{uid}` with `{ role: "admin" }` -> MUST return `PERMISSION_DENIED`.
11. **Public Site Content Tampering**: Unauthenticated or non-admin user updating `/site_content/home` -> MUST return `PERMISSION_DENIED`.
12. **Immutable Field Mutation by Admin**: Updating `/enquiries/{id}` while mutating `createdAt` or `email` -> MUST return `PERMISSION_DENIED`.
