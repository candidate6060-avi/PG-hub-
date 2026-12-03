/**
 * Phase 0 Security Rules Test Suite for PGHub (Dirty Dozen Adversarial Matrix)
 * Run against Firebase Emulator Suite with @firebase/rules-unit-testing.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  collectionPath: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expected: 'PERMISSION_DENIED';
  payload?: Record<string, unknown>;
  rationale: string;
}

export const DIRTY_DOZEN_SECURITY_TESTS: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Self-Assigned Admin Role on Profile Create',
    collectionPath: 'users/uid1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { uid: 'uid1', displayName: 'Mallory', role: 'admin' },
    rationale: 'role allowlist strictly permits only student or owner.',
  },
  {
    id: 2,
    name: 'Shadow Field Injection on PG Listing',
    collectionPath: 'pg_listings/pg_shadow',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { id: 'pg_shadow', ownerId: 'uid1', isAdminVerified: true },
    rationale: 'isValidPGListing enforces keys().hasOnly(...) rejecting unknown fields.',
  },
  {
    id: 3,
    name: 'Identity Spoofing on Tenant Inquiry',
    collectionPath: 'inquiries/inq_spoof',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { userId: 'victim_uid', listingId: 'dream-pg-noida', status: 'pending' },
    rationale: 'incoming().userId == request.auth.uid rejects spoofed ownership.',
  },
  {
    id: 4,
    name: 'Cross-User PII Read',
    collectionPath: 'users/uid2/private/info',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
    rationale: 'PII subcollection strictly allows only isOwner(userId) or isAdmin().',
  },
  {
    id: 5,
    name: 'Unscoped Inquiry List Scraping',
    collectionPath: 'inquiries',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    rationale: 'allow list evaluates resource.data.userId == request.auth.uid.',
  },
  {
    id: 6,
    name: 'Client Timestamp Backdating',
    collectionPath: 'inquiries/inq_backdate',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { createdAt: '2020-01-01T00:00:00Z' },
    rationale: 'Temporal integrity requires incoming().createdAt == request.time.',
  },
  {
    id: 7,
    name: 'Document ID Poisoning',
    collectionPath: 'pg_listings/bad..id$%20',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    rationale: 'isValidId enforces ^[a-zA-Z0-9_\\-]+$ and <= 128 chars.',
  },
  {
    id: 8,
    name: 'Array Overflow Resource Exhaustion',
    collectionPath: 'pg_listings/pg_overflow',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payload: { amenities: Array.from({ length: 50 }, (_, i) => `item_${i}`) },
    rationale: 'isBoundedStringList caps amenities at size <= 15.',
  },
  {
    id: 9,
    name: 'Terminal State Re-opening',
    collectionPath: 'inquiries/inq_closed',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    payload: { status: 'pending' },
    rationale: 'existing().status != "closed" locks terminal inquiry states.',
  },
  {
    id: 10,
    name: 'Immutable ownerId Tampering',
    collectionPath: 'pg_listings/pg_1',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    payload: { ownerId: 'other_uid' },
    rationale: 'incoming().ownerId == existing().ownerId and affectedKeys().hasOnly prevent ownership hijacking.',
  },
  {
    id: 11,
    name: 'Orphaned Favorite Without Parent User',
    collectionPath: 'users/ghost_uid/favorites/dream-pg-noida',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    rationale: 'Master Gate requires exists(/databases/$(database)/documents/users/$(userId)).',
  },
  {
    id: 12,
    name: 'Unverified Email Admin Spoof',
    collectionPath: 'inquiries/inq_other',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
    rationale: 'isBootstrapAdmin mandates request.auth.token.email_verified == true.',
  },
];
