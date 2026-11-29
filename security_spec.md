# Security Specification — Yoko Apasra Awards 2026 (Firestore)

## 1. Data Invariants

1. **Zero Public Results Leakage**: Public visitors and non-admin authenticated users MUST NOT be able to `get` or `list` any document in `/ballots/{ballotId}`. Tallying and export are strictly restricted to verified administrators.
2. **Atomic & Complete Ballots**: Every document created in `/ballots/{ballotId}` MUST contain all 4 category selections (`melhorLook`, `melhorMaquiagem`, `melhorPenteado`, `melhorEvento`), a valid `idioma` (`pt`, `en`, `es`, or `th`), and a server-enforced `createdAt == request.time`.
3. **Immutable Vote Ledger**: Once created, a document in `/ballots/{ballotId}` MUST NEVER be updated (`allow update: if false`).
4. **No PII Storage**: `/ballots/{ballotId}` strictly rejects any extra or shadow keys (such as `email`, `ip`, `userId`, `isAdmin`, `weight`), enforcing both `hasAll` and `hasOnly`.
5. **Path & Payload Volumetric Bounds**: All document IDs must match `^[a-zA-Z0-9_-]+$` (`<= 128` chars) and all choice IDs must match `^[a-zA-Z0-9_-]+$` (`2..64` chars) to prevent ID poisoning and resource exhaustion.
6. **Verified Admin Gate**: Admin privileges require `request.auth != null` AND `request.auth.token.email_verified == true`, matched against the bootstrapped admin email (`canalarrobatop@gmail.com`) or an immutable record in `/admins/{uid}`. Clients can NEVER create, update, or delete `/admins/{uid}`.

## 2. The "Dirty Dozen" Adversarial Payloads

| # | Attack Vector | Target | Payload / Operation | Expected Result |
|---|---|---|---|---|
| 1 | Shadow Field Injection | `create /ballots/b1` | Valid ballot + `isAdmin: true` | `PERMISSION_DENIED` |
| 2 | Missing Required Category | `create /ballots/b2` | Missing `melhorEvento` | `PERMISSION_DENIED` |
| 3 | Client Timestamp Spoofing | `create /ballots/b3` | `createdAt: "2020-01-01T00:00:00Z"` (not `request.time`) | `PERMISSION_DENIED` |
| 4 | Oversized String Poisoning | `create /ballots/b4` | `melhorLook: "a".repeat(2000)` | `PERMISSION_DENIED` |
| 5 | Invalid Regex / Injection in Choice ID | `create /ballots/b5` | `melhorLook: "../admins/hack"` | `PERMISSION_DENIED` |
| 6 | Invalid Language Enum | `create /ballots/b6` | `idioma: "fr"` | `PERMISSION_DENIED` |
| 7 | Type Poisoning (Non-String Choice) | `create /ballots/b7` | `melhorPenteado: 12345` | `PERMISSION_DENIED` |
| 8 | Document ID Poisoning | `create /ballots/bad$id!...` | Valid ballot at invalid doc ID (`>128` chars or special chars) | `PERMISSION_DENIED` |
| 9 | Vote Tampering (Update) | `update /ballots/b1` | Changing `melhorLook` even as Admin | `PERMISSION_DENIED` |
| 10 | Public Tally Scraping (`list`) | `list /ballots` | Unauthenticated or non-admin user querying `/ballots` | `PERMISSION_DENIED` |
| 11 | Unverified Admin Email Spoof | `list /ballots` | Auth token `email: "canalarrobatop@gmail.com"`, `email_verified: false` | `PERMISSION_DENIED` |
| 12 | Self-Assigned Admin Escalation | `create /admins/attackerUid` | `{ role: "admin", createdAt: request.time }` by non-admin or admin | `PERMISSION_DENIED` |
