# Security Specification — Память (Ушачи)

## 1. Data Invariants

1. **Public Read / Zero PII**: `siteConfig` and `siteEntries` store strictly public historical encyclopedia content with no email addresses, phone numbers, or private user profiles.
2. **Verified Owner Write Authority**: Only the bootstrapped verified owner (`request.auth.token.email_verified == true && request.auth.token.email == 'kashkomaksim@gmail.com'`) or a UID present in `/admins/{uid}` may create, update, or delete `siteConfig` and `siteEntries`.
3. **Immutable Ownership & Creation Timestamps**: `authorUid` and `createdAt` on `siteEntries` (and `createdAt` on `siteConfig`) cannot change after creation. `createdAt` and `updatedAt` must equal `request.time`.
4. **Locked Admin Registry**: `/admins/{adminUid}` cannot be created, modified, or deleted from client SDKs; only the admin UID itself can read its own marker if needed.
5. **Strict Path & Schema Validation**: Document IDs must match `^[a-zA-Z0-9_\-]+$` and be `<= 128` chars. `siteConfig` only accepts `configId == 'home'`. Every string and array enforces explicit `.size()` bounds. No shadow/ghost keys allowed.

## 2. "Dirty Dozen" Attack Payloads (All Must Return `PERMISSION_DENIED`)

1. **Unauthenticated Write to `siteEntries`**: Anonymous visitor calls `setDoc(siteEntries/history-ushachy, ...)`.
2. **Non-Owner Google Account Write**: Authenticated user `evil@example.com` (`email_verified: true`) tries to update `siteEntries/church-003-lawrence`.
3. **Unverified Admin Email Spoof**: Request carries `email: 'kashkomaksim@gmail.com'` with `email_verified: false`.
4. **Shadow/Ghost Field Injection**: Owner sends `isVerified: true` or `role: 'superadmin'` alongside valid `siteEntries` fields.
5. **ID Poisoning**: Document ID contains spaces, slashes, or 200+ characters.
6. **ID Mismatch**: `entryId` path is `custom-a`, while payload `id` is `custom-b`.
7. **Invalid Section Enum**: `section: 'hacked'` outside the 8 allowed section keys.
8. **Type / Size Poisoning**: `title` passed as a boolean, number, or 5,000-character string; `paragraphs` exceeding 80 elements or containing a non-string at index 0.
9. **Timestamp Forgery**: Client sends hardcoded `createdAt` / `updatedAt` instead of `serverTimestamp()`.
10. **Immutable Field Tampering**: Owner updates `createdAt` or `authorUid` on an existing `siteEntries` doc.
11. **Arbitrary `siteConfig` Document**: Owner tries creating `siteConfig/other` instead of `siteConfig/home`.
12. **Client-Side Privilege Escalation**: Any signed-in user tries `setDoc(admins/<uid>, { enabled: true })`.
