# PGHub Firestore Security Specification (Phase 0)

## 1. Data Invariants

1. **Identity Isolation**: A user may only create, read, or update their own `/users/{userId}` and `/users/{userId}/private/{infoId}` documents. No user can self-assign an `'admin'` role.
2. **Master Gate for Subcollections**: Every document inside `/users/{userId}/favorites/{listingId}` and `/users/{userId}/private/{infoId}` requires the parent `/users/{userId}` document to exist.
3. **Catalog Integrity**: Public visitors can read published `/pg_listings/{listingId}` documents (`isPublished == true`). Only verified authenticated owners (with `ownerId == request.auth.uid`) or admins can create or modify listings; `ownerId`, `id`, and `createdAt` are immutable after creation.
4. **PII Protection**: Tenant `inquiries` and `contact_messages` contain phone numbers and emails and are strictly readable only by the submitting user (`resource.data.userId == request.auth.uid`) or an admin.
5. **Terminal State Locking**: Once an inquiry reaches `status == 'closed'` or a contact message reaches `status == 'resolved'`, non-admin updates are permanently blocked.
6. **Temporal Integrity**: All `createdAt` and `updatedAt` fields must strictly equal `request.time`.
7. **Volumetric & Key Guarding**: Every string has strict `size()` limits, every array is strictly bounded (`size() <= MAX`), every ID matches `^[a-zA-Z0-9_\-]+$`, and every `create`/`update` enforces `hasOnly()` key allowlists.

## 2. The "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)

1. **Self-Assigned Admin Role** (`create /users/uid1`): `{ uid: "uid1", role: "admin", ... }` -> Denied because `role` only allows `['student', 'owner']`.
2. **Shadow Field Injection on Listing** (`create /pg_listings/pg1`): Valid listing payload + `{ isAdminVerified: true }` -> Denied by `keys().hasOnly(...)`.
3. **Identity Spoofing on Inquiry** (`create /inquiries/inq1`): Authenticated as `uid1`, sends `{ userId: "uid2", ... }` -> Denied because `data.userId == request.auth.uid`.
4. **Cross-User PII Read** (`get /users/uid2/private/info`): Authenticated as `uid1` -> Denied by `isOwner(userId)`.
5. **Cross-User Inquiry Scraping** (`list /inquiries`): Authenticated as `uid1` querying without `where('userId', '==', 'uid1')` -> Denied by `resource.data.userId == request.auth.uid`.
6. **Timestamp Backdating** (`create /inquiries/inq1`): Sends client timestamp `2020-01-01T00:00:00Z` instead of `request.time` -> Denied by `incoming().createdAt == request.time`.
7. **ID Poisoning** (`create /pg_listings/bad..id$%`): Invalid characters or >128 chars in document ID -> Denied by `isValidId(listingId)`.
8. **Denial-of-Wallet Array Overflow** (`create /pg_listings/pg2`): `amenities` array with 50 items -> Denied by `data.amenities.size() <= 15`.
9. **Terminal State Re-opening** (`update /inquiries/inq_closed`): Tenant attempts to change `status` from `'closed'` back to `'pending'` -> Denied by `existing().status != 'closed'`.
10. **Immutable Owner Tampering** (`update /pg_listings/pg1`): Owner attempts to change `ownerId` to `'uid2'` -> Denied by `incoming().ownerId == existing().ownerId` and `affectedKeys().hasOnly(...)`.
11. **Orphaned Favorite Write** (`create /users/uid1/favorites/pg1`): Parent `/users/uid1` does not exist -> Denied by Master Gate `exists(/databases/$(database)/documents/users/$(userId))`.
12. **Unverified Admin Email Spoof** (`get /inquiries/inq_other`): Token has admin email string but `email_verified: false` -> Denied by `request.auth.token.email_verified == true`.
