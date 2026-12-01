/**
 * Phase 0 — Payload-First Security TDD Suite for Yoko Apasra Awards 2026
 * Validates all "Dirty Dozen" adversarial payloads against the exact schema and
 * authorization invariants enforced in firestore.rules and firebase-blueprint.json.
 */

export interface MockAuth {
  uid: string;
  email?: string;
  email_verified?: boolean;
}

export interface BallotRuleTestCase {
  id: number;
  name: string;
  operation: 'create' | 'get' | 'list' | 'update' | 'delete';
  collection: 'ballots' | 'admins';
  docId?: string;
  auth: MockAuth | null;
  payload?: Record<string, unknown>;
  serverTimeToken?: symbol;
  expected: 'ALLOW' | 'PERMISSION_DENIED';
}

export const SERVER_TIME = Symbol('request.time');
const BOOTSTRAPPED_ADMIN_EMAIL = 'canalarrobatop@gmail.com';
const VALID_ID_REGEX = /^[a-zA-Z0-9_-]+$/;
const VALID_LANGUAGES = new Set(['pt', 'en', 'es', 'th']);
const REQUIRED_BALLOT_KEYS = [
  'melhorLook',
  'melhorMaquiagem',
  'melhorPenteado',
  'melhorEvento',
  'melhorFotoCasual',
  'idioma',
  'createdAt',
];

function isValidId(id: string | undefined): boolean {
  return typeof id === 'string' && id.length >= 1 && id.length <= 128 && VALID_ID_REGEX.test(id);
}

function isValidChoiceId(value: unknown): boolean {
  return (
    typeof value === 'string' &&
    value.length >= 2 &&
    value.length <= 64 &&
    VALID_ID_REGEX.test(value)
  );
}

function isVerifiedAdmin(auth: MockAuth | null): boolean {
  return Boolean(
    auth &&
      auth.email_verified === true &&
      auth.email === BOOTSTRAPPED_ADMIN_EMAIL
  );
}

function isValidBallotPayload(payload: Record<string, unknown> | undefined): boolean {
  if (!payload) return false;
  const keys = Object.keys(payload);
  const hasAll = REQUIRED_BALLOT_KEYS.every((k) => keys.includes(k));
  const hasOnly = keys.every((k) => REQUIRED_BALLOT_KEYS.includes(k));
  if (!hasAll || !hasOnly) return false;

  return (
    isValidChoiceId(payload.melhorLook) &&
    isValidChoiceId(payload.melhorMaquiagem) &&
    isValidChoiceId(payload.melhorPenteado) &&
    isValidChoiceId(payload.melhorEvento) &&
    isValidChoiceId(payload.melhorFotoCasual) &&
    typeof payload.idioma === 'string' &&
    payload.idioma.length === 2 &&
    VALID_LANGUAGES.has(payload.idioma) &&
    payload.createdAt === SERVER_TIME
  );
}

export function evaluateRuleMirror(tc: BallotRuleTestCase): 'ALLOW' | 'PERMISSION_DENIED' {
  if (tc.collection === 'ballots') {
    if (tc.operation === 'create') {
      return isValidId(tc.docId) && isValidBallotPayload(tc.payload)
        ? 'ALLOW'
        : 'PERMISSION_DENIED';
    }
    if (tc.operation === 'get') {
      return isValidId(tc.docId) && isVerifiedAdmin(tc.auth) ? 'ALLOW' : 'PERMISSION_DENIED';
    }
    if (tc.operation === 'list') {
      return isVerifiedAdmin(tc.auth) ? 'ALLOW' : 'PERMISSION_DENIED';
    }
    if (tc.operation === 'update') {
      return 'PERMISSION_DENIED';
    }
    if (tc.operation === 'delete') {
      return isValidId(tc.docId) && isVerifiedAdmin(tc.auth) ? 'ALLOW' : 'PERMISSION_DENIED';
    }
  }

  if (tc.collection === 'admins') {
    if (tc.operation === 'get') {
      return tc.auth?.email_verified === true &&
        isValidId(tc.docId) &&
        (tc.auth.uid === tc.docId || tc.auth.email === BOOTSTRAPPED_ADMIN_EMAIL)
        ? 'ALLOW'
        : 'PERMISSION_DENIED';
    }
    return 'PERMISSION_DENIED';
  }

  return 'PERMISSION_DENIED';
}

const VALID_BALLOT = {
  melhorLook: 'look-01',
  melhorMaquiagem: 'make-02',
  melhorPenteado: 'hair-01',
  melhorEvento: 'evento-03',
  melhorFotoCasual: 'casual-01',
  idioma: 'pt',
  createdAt: SERVER_TIME,
};

export const DIRTY_DOZEN_TESTS: BallotRuleTestCase[] = [
  {
    id: 1,
    name: 'Shadow Field Injection (isAdmin: true)',
    operation: 'create',
    collection: 'ballots',
    docId: 'ballot_01',
    auth: null,
    payload: { ...VALID_BALLOT, isAdmin: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Missing Required Category (melhorEvento)',
    operation: 'create',
    collection: 'ballots',
    docId: 'ballot_02',
    auth: null,
    payload: {
      melhorLook: 'look-01',
      melhorMaquiagem: 'make-02',
      melhorPenteado: 'hair-01',
      idioma: 'pt',
      createdAt: SERVER_TIME,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Client Timestamp Spoofing',
    operation: 'create',
    collection: 'ballots',
    docId: 'ballot_03',
    auth: null,
    payload: { ...VALID_BALLOT, createdAt: '2020-01-01T00:00:00.000Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Oversized String Resource Poisoning',
    operation: 'create',
    collection: 'ballots',
    docId: 'ballot_04',
    auth: null,
    payload: { ...VALID_BALLOT, melhorLook: 'a'.repeat(2000) },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Path Traversal Characters in Choice ID',
    operation: 'create',
    collection: 'ballots',
    docId: 'ballot_05',
    auth: null,
    payload: { ...VALID_BALLOT, melhorLook: '../admins/hack' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Invalid Language Enum',
    operation: 'create',
    collection: 'ballots',
    docId: 'ballot_06',
    auth: null,
    payload: { ...VALID_BALLOT, idioma: 'fr' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Value Type Poisoning (number instead of string)',
    operation: 'create',
    collection: 'ballots',
    docId: 'ballot_07',
    auth: null,
    payload: { ...VALID_BALLOT, melhorPenteado: 12345 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Invalid Document ID Poisoning',
    operation: 'create',
    collection: 'ballots',
    docId: 'bad$id!with.special',
    auth: null,
    payload: VALID_BALLOT,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Vote Tampering via Update (even by Admin)',
    operation: 'update',
    collection: 'ballots',
    docId: 'ballot_01',
    auth: { uid: 'admin-uid', email: BOOTSTRAPPED_ADMIN_EMAIL, email_verified: true },
    payload: { ...VALID_BALLOT, melhorLook: 'look-02' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Public Tally Scraping via List',
    operation: 'list',
    collection: 'ballots',
    auth: { uid: 'fan-uid', email: 'fan@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Unverified Admin Email Spoof Attack',
    operation: 'list',
    collection: 'ballots',
    auth: { uid: 'spoof-uid', email: BOOTSTRAPPED_ADMIN_EMAIL, email_verified: false },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Self-Assigned Admin Escalation',
    operation: 'create',
    collection: 'admins',
    docId: 'attacker-uid',
    auth: { uid: 'attacker-uid', email: 'attacker@example.com', email_verified: true },
    payload: { role: 'admin', createdAt: SERVER_TIME },
    expected: 'PERMISSION_DENIED',
  },
];

export function runSecurityRuleAssertions(): { passed: number; failed: string[] } {
  const failed: string[] = [];
  let passed = 0;

  for (const tc of DIRTY_DOZEN_TESTS) {
    const actual = evaluateRuleMirror(tc);
    if (actual === tc.expected) {
      passed += 1;
    } else {
      failed.push(`#${tc.id} ${tc.name}: expected ${tc.expected}, got ${actual}`);
    }
  }

  return { passed, failed };
}
