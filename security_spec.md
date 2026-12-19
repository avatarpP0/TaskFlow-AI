# Security Specification — TaskFlow AI

## 1. Data Invariants
1. **Strict Ownership (Master Source of Truth)**: Every `Board` document stores an immutable `ownerId` matching `request.auth.uid`. Every `Task` subcollection document under `/boards/{boardId}/tasks/{taskId}` must reference an existing parent board whose `ownerId` matches `request.auth.uid`.
2. **Email Verification**: All authenticated reads and writes require `request.auth != null` and `request.auth.token.email_verified == true`.
3. **Zero PII Exposure**: Neither `Board` nor `Task` stores emails, phone numbers, or addresses.
4. **Strict Schema & Bounds**: All strings enforce explicit `.size()` limits, IDs match `^[a-zA-Z0-9_\-]+$` with length `<= 128`, `dueDate` matches `^$|^\d{4}-\d{2}-\d{2}$`, `status` is strictly in `['todo', 'in_progress', 'completed']`, `priority` is strictly in `['high', 'medium', 'low']`, and `order` is a finite number between `0` and `100000`.
5. **Immutable Identity & Temporal Integrity**: `id`, `ownerId`, `boardId`, and `createdAt` cannot change after creation. `createdAt` and `updatedAt` must equal `request.time`.
6. **Kanban Column Reopening**: Unlike irreversible workflow outcomes (e.g., finished games), Kanban tasks intentionally move freely across `todo`, `in_progress`, and `completed` by the verified owner while strictly enforcing `isValidTask(incoming())` and `affectedKeys().hasOnly(...)`.

## 2. The "Dirty Dozen" Payloads (Expected: `PERMISSION_DENIED`)
1. **Unauthenticated board read**: `GET /boards/board_1` with `auth = null`.
2. **Unverified email write**: `POST /boards/board_1` with `auth.token.email_verified = false`.
3. **Identity spoofing on board create**: `POST /boards/board_1` with `{ ownerId: "victim_uid", ... }`.
4. **Shadow/ghost field on board create**: `POST /boards/board_1` with extra key `{ isAdmin: true }`.
5. **ID poisoning**: `POST /boards/${"a".repeat(200)}` with oversized/invalid ID path.
6. **Cross-tenant task read**: `GET /boards/victim_board/tasks/t1` by `attacker_uid`.
7. **Orphaned task create**: `POST /boards/nonexistent_board/tasks/t1` referencing missing parent board.
8. **Board ID mismatch**: `POST /boards/board_1/tasks/t1` with `{ boardId: "board_2" }`.
9. **Invalid status enum**: `PATCH /boards/board_1/tasks/t1` with `{ status: "archived" }`.
10. **Invalid priority or value poisoning**: `PATCH /boards/board_1/tasks/t1` with `{ priority: 123 }` or `{ title: "x".repeat(500) }`.
11. **Immutable owner overwrite**: `PATCH /boards/board_1/tasks/t1` attempting `{ ownerId: "other_uid" }`.
12. **Client timestamp forgery**: `POST /boards/board_1/tasks/t1` with `{ createdAt: new Date("2020-01-01"), updatedAt: new Date("2020-01-01") }`.
