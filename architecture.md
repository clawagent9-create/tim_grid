# TeamGrid — Architecture

## 1. High-Level System Diagram

```
┌─────────────────────┐        HTTPS/JSON         ┌──────────────────────┐
│   Frontend (SPA)    │  ───────────────────────▶ │   Backend (API)      │
│  React + TypeScript │  ◀─────────────────────── │  Node.js + Express   │
│  Vite dev server    │        REST responses      │  + Socket.io server  │
│                     │  ◀═══════════════════════▶│  TypeScript          │
└─────────────────────┘   WebSocket (board rooms)  └──────────┬───────────┘
                                                               │
                                                     Prisma ORM│ (SQL)
                                                               ▼
                                                    ┌──────────────────────┐
                                                    │   PostgreSQL 16      │
                                                    │   (teamgrid_dev)     │
                                                    └──────────────────────┘

No external services beyond the app itself in MVP (no email provider, no file
storage). The backend now runs both the REST API and a Socket.io server in the
same Node process, broadcasting board changes to connected clients in real time.
No file storage or email provider is introduced by this change.
```

## 2. Tech Stack Rationale

| Choice | Why it fits |
|---|---|
| **React + TypeScript** | Component model matches the board/item/column UI naturally; TypeScript catches shape mismatches between the many nested entities (Board → Group → Item → Column value) before runtime |
| **Vite** | Fast local dev iteration; no need for Next.js's server-rendering features since this is a local-dev, behind-auth SPA with no SEO requirement |
| **Node.js + Express** | Minimal, well-understood REST framework; avoids the learning overhead of a heavier framework (Nest, Fastify) for an MVP-scoped API surface |
| **PostgreSQL** | Relational structure fits the domain well (Workspace → Board → Group → Item is a clean foreign-key hierarchy); strong support for the filter/sort/group queries the table view needs |
| **Prisma** | Type-safe query layer that matches TypeScript on both ends of the stack; migrations and seeding are built in, which keeps setup scriptable for local dev |
| **JWT auth** | Stateless, simple to reason about for a small-team MVP; no session store needed given no horizontal scaling requirement yet |
| **React Query** | Server state (boards, items) is the dominant kind of state in this app; React Query's caching/invalidation model fits data that changes via API calls far better than a client-state library like Redux |
| **Socket.io (websockets) for live updates (see §8)** | Live board updates are a stated MVP requirement, so teammates viewing the same board need to see each other's changes without refreshing; Socket.io gives room-based broadcast (one room per board) with reconnection handling built in, on top of the same Express HTTP server |

## 3. Database Schema

```mermaid
erDiagram
    USER {
        uuid id PK
        string email
        string password_hash
        string display_name
        timestamp created_at
    }
    WORKSPACE {
        uuid id PK
        string name
        uuid owner_id FK
        timestamp created_at
    }
    MEMBERSHIP {
        uuid id PK
        uuid user_id FK
        uuid workspace_id FK
        string role
        timestamp created_at
    }
    BOARD {
        uuid id PK
        uuid workspace_id FK
        string name
        timestamp created_at
    }
    COLUMN_DEF {
        uuid id PK
        uuid board_id FK
        string name
        string type
        json config
        int position
    }
    GROUP_ITEM {
        uuid id PK
        uuid board_id FK
        string name
        int position
    }
    ITEM {
        uuid id PK
        uuid group_id FK
        string name
        int position
        timestamp created_at
    }
    ITEM_VALUE {
        uuid id PK
        uuid item_id FK
        uuid column_id FK
        json value
    }
    COMMENT {
        uuid id PK
        uuid item_id FK
        uuid user_id FK
        string body
        timestamp created_at
    }
    ACTIVITY_LOG {
        uuid id PK
        uuid board_id FK
        uuid user_id FK
        string action
        json metadata
        timestamp created_at
    }

    USER ||--o{ MEMBERSHIP : has
    WORKSPACE ||--o{ MEMBERSHIP : has
    WORKSPACE ||--o{ BOARD : contains
    BOARD ||--o{ COLUMN_DEF : defines
    BOARD ||--o{ GROUP_ITEM : contains
    GROUP_ITEM ||--o{ ITEM : contains
    ITEM ||--o{ ITEM_VALUE : has
    COLUMN_DEF ||--o{ ITEM_VALUE : "typed by"
    ITEM ||--o{ COMMENT : has
    USER ||--o{ COMMENT : writes
    BOARD ||--o{ ACTIVITY_LOG : records
    USER ||--o{ ACTIVITY_LOG : causes
```

**Notes:**
- `ITEM_VALUE` is an EAV-style table (one row per item × column) rather than dynamic columns on `ITEM`, so that adding a new column type never requires a schema migration — this is the mechanic that makes columns "customizable."
- `COLUMN_DEF.config` (JSON) holds type-specific settings (e.g. status label/color options, dropdown options).
- `GROUP_ITEM` is named to avoid clashing with SQL's reserved `GROUP` keyword.
- `role` on `MEMBERSHIP` is one of `OWNER`, `ADMIN`, `MEMBER`, `GUEST`.

## 4. API Design (REST)

Base path: `/api`. All endpoints except auth require a valid JWT in the `Authorization: Bearer <token>` header.

### Auth
| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/auth/signup` | Create user, return JWT |
| POST | `/auth/login` | Authenticate, return JWT |
| GET | `/auth/me` | Return current user profile |

### Workspaces
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/workspaces` | List workspaces current user belongs to |
| POST | `/workspaces` | Create workspace (creator becomes Owner) |
| GET | `/workspaces/:id` | Get workspace detail |
| POST | `/workspaces/:id/invite` | Invite a user by email with a role |

### Boards
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/workspaces/:workspaceId/boards` | List boards in a workspace |
| POST | `/workspaces/:workspaceId/boards` | Create board |
| GET | `/boards/:id` | Get board with columns, groups, items, item values |
| PATCH | `/boards/:id` | Rename board / reorder columns |
| DELETE | `/boards/:id` | Delete board |

### Columns
| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/boards/:boardId/columns` | Add column (name, type, config) |
| PATCH | `/columns/:id` | Update column config/position |
| DELETE | `/columns/:id` | Remove column |

### Groups
| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/boards/:boardId/groups` | Add group |
| PATCH | `/groups/:id` | Rename/reorder group |
| DELETE | `/groups/:id` | Delete group |

### Items
| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/groups/:groupId/items` | Create item |
| PATCH | `/items/:id` | Rename/reorder/move item between groups |
| DELETE | `/items/:id` | Delete item |
| PUT | `/items/:id/values/:columnId` | Set a single column value on an item |
| POST | `/items/bulk-update` | Bulk status/value update across selected item IDs |

### Comments & Activity
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/items/:id/comments` | List comments on an item |
| POST | `/items/:id/comments` | Add comment |
| GET | `/boards/:id/activity` | List activity log entries for a board |

### Example: `GET /boards/:id` response shape

```json
{
  "id": "brd_123",
  "name": "Product Launch",
  "workspaceId": "ws_456",
  "columns": [
    { "id": "col_1", "name": "Status", "type": "status", "position": 0,
      "config": { "options": [{ "label": "Todo", "color": "#999" }, { "label": "Done", "color": "#2ecc71" }] } },
    { "id": "col_2", "name": "Owner", "type": "people", "position": 1, "config": {} }
  ],
  "groups": [
    {
      "id": "grp_1", "name": "To Do", "position": 0,
      "items": [
        {
          "id": "itm_1", "name": "Draft press release", "position": 0,
          "values": { "col_1": "Todo", "col_2": "user_789" }
        }
      ]
    }
  ]
}
```

### Example: `POST /workspaces/:workspaceId/boards` request/response

```json
// Request
{ "name": "Product Launch" }

// Response — 201 Created
{ "id": "brd_123", "workspaceId": "ws_456", "name": "Product Launch", "createdAt": "2026-07-26T09:00:00Z" }
```

## 5. Auth / Session Strategy

- Passwords hashed with bcrypt (cost factor 12) before storage — never stored in plain text.
- On login/signup, backend issues a JWT (7-day expiry) signed with `JWT_SECRET`, containing `userId`.
- Frontend stores the JWT in memory + `localStorage` for persistence across refreshes; attaches it as a Bearer token on every API call via an Axios/fetch interceptor.
- Backend middleware (`requireAuth`) validates the JWT on every protected route and attaches `req.user`.
- Role checks (Owner/Admin/Member/Guest) are enforced per-route via a `requireRole(workspaceId, [...allowedRoles])` middleware that checks the caller's `MEMBERSHIP` row.
- No refresh-token rotation in MVP — re-login after expiry is acceptable at this scale; can be added in Phase 2 if session length becomes a problem.

## 6. Folder / Module Structure

### Backend

```
backend/
├── src/
│   ├── routes/
│   │   ├── auth.routes.ts
│   │   ├── workspace.routes.ts
│   │   ├── board.routes.ts
│   │   ├── column.routes.ts
│   │   ├── group.routes.ts
│   │   ├── item.routes.ts
│   │   └── comment.routes.ts
│   ├── controllers/          # one file per resource, mirrors routes/
│   ├── services/             # business logic, called by controllers
│   ├── middleware/
│   │   ├── auth.middleware.ts
│   │   ├── role.middleware.ts
│   │   └── error.middleware.ts
│   ├── db/
│   │   └── prisma.ts         # singleton Prisma client
│   ├── sockets/
│   │   ├── socket.server.ts   # Socket.io server setup, attached to the HTTP server
│   │   └── board.events.ts    # board:updated, item:updated, comment:added emitters
│   ├── utils/
│   └── server.ts
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
└── package.json
```

### Frontend

```
frontend/
├── src/
│   ├── components/            # buttons, modals, inputs — presentational, reused across features
│   ├── features/
│   │   ├── auth/
│   │   ├── workspace/
│   │   ├── board/
│   │   ├── item/              # item detail panel + comments
│   │   └── activity/
│   ├── views/
│   │   ├── TableView.tsx
│   │   └── KanbanView.tsx
│   ├── api/
│   │   ├── client.ts           # fetch/axios instance + interceptor
│   │   ├── socket.ts           # Socket.io client instance + connect/join-room helpers
│   │   └── hooks/              # useBoards, useBoard, useCreateItem, etc. (React Query)
│   ├── context/
│   │   └── AuthContext.tsx
│   ├── routes/                 # React Router route definitions
│   └── main.tsx
└── package.json
```

## 7. Frontend State Management

- **Server state** (workspaces, boards, items, comments, activity): React Query. Each resource gets a query key convention (`['board', boardId]`, `['items', groupId]`) and mutations invalidate the relevant keys on success. Incoming websocket events (see §8) also trigger targeted cache invalidation, so both the acting user's own edits and other users' live changes flow through the same React Query cache — the UI never has two separate sources of truth for board data.
- **Client/UI state** (selected view, multi-select rows, open modals): local component state or a small `AppContext` where state needs to cross a few components (e.g. current selected item ID for the detail panel).
- **Auth state**: a dedicated `AuthContext` holding the current user + JWT, initialized from `localStorage` on load.

## 8. Real-Time Update Strategy

**Choice: websockets (Socket.io), not polling.**

Rationale: live board updates are an explicit MVP requirement — when one teammate changes an item, others viewing the same board should see it without refreshing or waiting on a poll interval.

**Design:**
- The backend runs a Socket.io server attached to the same HTTP server as the Express API (single Node process, no separate service to deploy).
- Each open board is a **Socket.io room** (`board:<boardId>`). The frontend joins the room for whichever board is currently open, and leaves it on navigating away.
- After any mutation that changes board data (item create/update/move, column value edit, group/column changes, comment added, activity log entry written), the backend emits a scoped event into that board's room — e.g. `item:updated`, `comment:added`, `board:activity` — carrying just the changed entity, not the whole board.
- On the frontend, a socket listener maps incoming events to React Query cache invalidations/updates for the relevant query keys (e.g. `item:updated` → invalidate `['board', boardId]` and `['items', groupId]`). This means REST is still the source of truth for reads/writes; websockets only tell the client *when* to refetch or what changed, keeping the two layers cleanly separated.
- Reconnection: Socket.io's built-in reconnection handles brief network drops; on reconnect, the client re-joins its current board room and does one React Query refetch to reconcile any events missed while disconnected.
- Auth: the socket connection is authenticated using the same JWT, passed during the Socket.io handshake and validated before the client is allowed to join any board room (so a Guest without access to a board can't join its room).

---

Next: see `flows.md` for step-by-step user flows and sequence diagrams.
