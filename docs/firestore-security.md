# Al Goroob Tourism LLC — Firestore Security Specification

## 1. Data Invariants
- Public visitors may submit travel inquiries (`inquiries`) only with `status == 'new'`, empty assignment (`assignedToUid == ''`), and server timestamps (`request.time`).
- Public visitors may NEVER read or list `inquiries`, `customers`, `bookings`, `staff_users`, or `audit_logs` (strict PII isolation).
- Public status tracking reads ONLY from `inquiry_status_public/{referenceNumber}` via single-document `get` (never `list`), which contains zero PII.
- Staff/Admin privileges are verified via `request.auth.token.email_verified == true` and either the bootstrapped owner email or an active `staff_users/{uid}` document. Users can never self-assign or escalate their own role.
- `audit_logs` are append-only by verified staff and immutable against updates or deletes.

## 2. Adversarial Payloads Blocked by Rules
1. Unauthenticated `list` on `/inquiries` -> `PERMISSION_DENIED`.
2. Public inquiry creation with `status: 'confirmed'` -> `PERMISSION_DENIED`.
3. Public inquiry creation with injected `assignedToUid` or shadow field `isVip: true` -> `PERMISSION_DENIED`.
4. Public inquiry creation with forged past/future `createdAt` (`!= request.time`) -> `PERMISSION_DENIED`.
5. Oversized `customerName` (>140 chars) or `message` (>2500 chars) -> `PERMISSION_DENIED`.
6. Unverified email claiming bootstrap admin -> `PERMISSION_DENIED`.
7. Self-promotion write to `/staff_users/{ownUid}` -> `PERMISSION_DENIED`.
8. Public `list` on `/inquiry_status_public` to scrape reference numbers -> `PERMISSION_DENIED`.
9. Public write to `/business_settings/primary` -> `PERMISSION_DENIED`.
10. Public read on `/customers/{id}` -> `PERMISSION_DENIED`.
11. Staff attempt to modify or delete `/audit_logs/{id}` -> `PERMISSION_DENIED`.
12. Unauthenticated write to `/catalog_items/{id}` -> `PERMISSION_DENIED`.
