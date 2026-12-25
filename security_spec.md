# HasaanXP Security Specification

## 1. Data Invariants
- Only verified admins (`request.auth.token.email_verified == true` and either matching bootstrapped creator email `hassaanmafia@gmail.com` or existing in `/admins/{uid}`) can create, update, or delete `/resources` and `/videos`.
- All `/resources` and `/videos` documents are publicly readable so viewers from YouTube can browse links without signing in.
- Every document ID on single-document operations must match `^[a-zA-Z0-9_\-]+$` and be at most 128 characters.
- No PII (email, phone, address) is stored in `/resources`, `/videos`, or `/requests`.
- Viewer `/requests` can only be created by verified signed-in users (`email_verified == true`), with `submitterId == request.auth.uid` and initial `status == 'pending'`.
- Only the submitting user (matching `submitterId`) or a verified admin can read a request; only a verified admin can change `status` or delete a request.
- Once a request reaches `status == 'done'`, only a verified admin can modify it (terminal state locking).
- All `createdAt` and `updatedAt` fields must equal `request.time` on creation, `createdAt` and `ownerId`/`submitterId` are immutable on update, and `updatedAt` must equal `request.time` on update.
- `/admins/{adminUid}` is strictly read-only for the matching authenticated user and never writable via client SDKs.

## 2. The Dirty Dozen Adversarial Payloads
1. **Unauthenticated resource create**: Anonymous caller attempts `setDoc('/resources/r1', ...)` -> `PERMISSION_DENIED`.
2. **Non-admin resource delete**: Verified regular viewer attempts `deleteDoc('/resources/r1')` -> `PERMISSION_DENIED`.
3. **Email spoofing attack**: Caller with `email: 'hassaanmafia@gmail.com'` and `email_verified: false` attempts to create a video -> `PERMISSION_DENIED`.
4. **Shadow field injection**: Admin sends valid resource payload plus `isSponsored: true` -> `PERMISSION_DENIED` (`hasOnly` rejection).
5. **Owner spoofing**: Admin sends valid video create payload with `ownerId: 'other-uid'` -> `PERMISSION_DENIED`.
6. **URL injection (`javascript:`)**: Admin submits resource with `url: 'javascript:alert(1)'` -> `PERMISSION_DENIED` (`^https?://.+` check).
7. **Self-assigned admin escalation**: Regular user writes `/admins/{uid}` with `{ role: 'admin' }` -> `PERMISSION_DENIED`.
8. **Request status shortcutting**: Viewer creates `/requests/req1` with `status: 'done'` -> `PERMISSION_DENIED`.
9. **Cross-user request snooping**: Viewer B queries `/requests` or reads Viewer A's request -> `PERMISSION_DENIED`.
10. **Client-forged timestamp**: Viewer creates request with hardcoded `createdAt` instead of `serverTimestamp()` -> `PERMISSION_DENIED`.
11. **ID poisoning attack**: Caller creates `/requests/<1500-char string>` -> `PERMISSION_DENIED` (`isValidId`).
12. **Terminal state tampering**: Viewer attempts to update a request after status is `'done'` -> `PERMISSION_DENIED`.
