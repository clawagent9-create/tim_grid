# TeamGrid — Flow Process

## 1. Sign Up / Log In → Land on Workspace

1. User visits the app, unauthenticated → redirected to `/login`.
2. New user clicks "Sign up" → enters email, password, display name → `POST /auth/signup`.
3. Backend hashes password, creates `User` row, issues JWT.
4. Frontend stores JWT in `AuthContext` + `localStorage`, redirects to `/workspaces`.
5. `GET /workspaces` returns workspaces the user belongs to (via `MEMBERSHIP`).
6. If exactly one workspace exists, auto-navigate into it; otherwise show a workspace picker.
7. On landing in a workspace, frontend establishes the Socket.io connection (authenticated with the JWT) for live updates on whichever board is opened next.

## 2. Create a Board → Add a Group → Add an Item → Edit a Column Value

1. Inside a workspace, user clicks "New Board" → `POST /workspaces/:workspaceId/boards` with `{ name }`.
2. Backend creates `Board` row, seeds it with a default `COLUMN_DEF` ("Status") and a default `GROUP_ITEM` ("To Do"), and writes an `ACTIVITY_LOG` entry (`board.created`).
3. Frontend navigates to the new board, joins its Socket.io room (`board:<boardId>`), and renders Table view.
4. User clicks "Add group" → `POST /boards/:boardId/groups` with `{ name }` → new `GROUP_ITEM` row.
5. User clicks "Add item" within a group → `POST /groups/:groupId/items` with `{ name }` → new `ITEM` row.
6. User clicks a column cell for that item and edits the value → `PUT /items/:id/values/:columnId` with `{ value }` → upserts an `ITEM_VALUE` row.
7. Backend writes an `ACTIVITY_LOG` entry (`item.value_changed`) and emits `item:updated` to the board's room.
8. Any other client with that board open receives the event and refetches/patches just that item — no manual refresh needed.

## 3. Change Item Status → Activity Log Updates → Automation Fires (Stub in MVP)

1. User changes an item's Status column value (e.g. "To Do" → "Done") via the status cell dropdown.
2. `PUT /items/:id/values/:columnId` with `{ value: "Done" }`.
3. Backend upserts the `ITEM_VALUE`, writes `ACTIVITY_LOG` entry (`item.status_changed`, metadata: `{ from, to }`), and emits `item:updated` + `board:activity` over the board's socket room.
4. Backend checks for an automation stub matching `on_status_change` for this board (MVP: automation rules are stored but the execution is a no-op/log-only stub — e.g. it writes an `ACTIVITY_LOG` entry `automation.stub_triggered` rather than actually sending a notification).
5. Frontend activity feed panel (subscribed to `board:activity` events) prepends the new entry live, without a page refresh.
6. Phase 2: the stub is replaced with real notification dispatch (e.g. in-app notification, email).

## 4. Switch Between Table View and Kanban View for the Same Board

1. User is on a board in Table view; clicks the "Kanban" view toggle.
2. No new network request is required — both views read from the same already-fetched `['board', boardId]` React Query cache entry (columns, groups, items, values).
3. Kanban view groups items by the board's Status column value instead of by `GROUP_ITEM`, rendering the same `ITEM` records as cards.
4. Dragging a card to a different status column in Kanban view issues the same `PUT /items/:id/values/:columnId` call as editing the cell would in Table view — both views mutate the identical underlying data, so switching back to Table view immediately reflects the change.
5. The board's socket room subscription persists across the view toggle, so live updates from other users keep flowing regardless of which view is active.

## 5. Invite a Teammate → Permission Applied

1. Workspace Owner/Admin opens workspace settings → "Invite" → enters teammate's email + selects a role (Admin, Member, or Guest).
2. `POST /workspaces/:id/invite` with `{ email, role }`.
3. Backend: if the email matches an existing `User`, creates a `MEMBERSHIP` row directly with the chosen role; if not, MVP behavior is to create a placeholder pending invite record that resolves into a `MEMBERSHIP` once that email signs up (Phase 2 can add actual invite emails).
4. Invited user (once logged in) sees the new workspace in `GET /workspaces`.
5. All subsequent requests from that user are checked against their `MEMBERSHIP.role` via the `requireRole` middleware — e.g. a Guest can `GET` boards and post comments but is rejected (`403`) on `POST /boards`, `DELETE /items/:id`, or invite endpoints.
6. If invited as Guest, the frontend hides board-creation and destructive-action controls entirely (in addition to the backend enforcing it), so the UI matches what's actually permitted.

---

## Sequence Diagram — Flow 2 (Create Item → Edit Column Value, with Live Update)

```mermaid
sequenceDiagram
    participant U1 as User A (Frontend)
    participant U2 as User B (Frontend, same board open)
    participant API as Backend API
    participant WS as Socket.io Server
    participant DB as PostgreSQL

    U1->>API: POST /groups/:groupId/items { name }
    API->>DB: INSERT INTO Item
    DB-->>API: item row
    API->>DB: INSERT INTO ActivityLog (item.created)
    API-->>U1: 201 Created (item)
    API->>WS: emit item:created to room board:<boardId>
    WS-->>U2: item:created event
    U2->>U2: React Query cache updated, new item rendered

    U1->>API: PUT /items/:id/values/:columnId { value }
    API->>DB: UPSERT ItemValue
    API->>DB: INSERT INTO ActivityLog (item.value_changed)
    API-->>U1: 200 OK (updated value)
    API->>WS: emit item:updated to room board:<boardId>
    WS-->>U2: item:updated event
    U2->>U2: React Query cache patched, cell updates live
```

## Sequence Diagram — Flow 3 (Status Change → Activity Log → Automation Stub)

```mermaid
sequenceDiagram
    participant U as User (Frontend)
    participant API as Backend API
    participant WS as Socket.io Server
    participant DB as PostgreSQL

    U->>API: PUT /items/:id/values/:statusColumnId { value: "Done" }
    API->>DB: UPSERT ItemValue (status = Done)
    API->>DB: INSERT INTO ActivityLog (item.status_changed)
    API->>DB: SELECT AutomationRule WHERE board_id AND trigger = on_status_change
    alt matching rule exists
        API->>DB: INSERT INTO ActivityLog (automation.stub_triggered)
    end
    API-->>U: 200 OK (updated value)
    API->>WS: emit item:updated + board:activity to room board:<boardId>
    WS-->>U: (and any other connected client in the room)
    U->>U: Status cell + activity feed update live, no refresh
```

## Data Flow — Column Value Edit Propagation (Live, Multi-Viewer)

```
[User A edits cell in Table view]
        │
        ▼
[Frontend: optimistic UI update to React Query cache]
        │
        ▼
[PUT /items/:id/values/:columnId] ──────▶ [Backend validates + authorizes via requireRole]
                                                      │
                                                      ▼
                                          [Prisma upserts ItemValue row in Postgres]
                                                      │
                                                      ▼
                                          [Backend writes ActivityLog entry]
                                                      │
                                                      ▼
                                    [Backend emits item:updated to Socket.io room board:<boardId>]
                                            │                              │
                                            ▼                              ▼
                              [User A's client: reconciles           [User B's client (same board open):
                               optimistic update with server            receives event, invalidates/patches
                               response — confirms or rolls back]        React Query cache for that item]
                                            │                              │
                                            ▼                              ▼
                                [Table/Kanban view re-renders      [Table/Kanban view re-renders
                                 with confirmed value]              with the new value, live]
```

---

Next: Phase 5 — backend scaffold and implementation.
