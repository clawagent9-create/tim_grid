# TeamGrid — Blueprint

## 1. Product Vision

TeamGrid is a lightweight, Monday.com-style work-tracking app that lets small teams organize projects into boards of customizable columns and views. It gives teams one shared, always-current picture of what's happening, who owns what, and what's overdue — without the setup overhead of heavier PM tools.

## 2. User Personas

| Persona | Role | Key Jobs-to-be-Done |
|---|---|---|
| **Team Lead (Owner/Admin)** | Creates workspaces/boards, manages members and permissions | Set up boards that match how the team works; see status at a glance; keep the right people informed |
| **Contributor (Member)** | Does the day-to-day work tracked on boards | Update their own items quickly; see what's assigned to them; comment/collaborate without friction |
| **Guest/Viewer** | External stakeholder or lightweight participant | View relevant boards/items; comment where allowed; no accidental edits |

## 3. Feature List

### MVP

| Feature | Rationale |
|---|---|
| Workspaces → Boards → Groups → Items hierarchy | Core structural mechanic; everything else depends on this existing first |
| Customizable columns: Status, People, Date, Text, Number, Checkbox, Dropdown | Minimum column set needed for boards to be useful for real work tracking |
| Table/grid view | Primary, most information-dense view; fastest to build and validate the data model |
| Kanban view (group by status) | Second-most-requested view; reuses the same item/column data with different rendering — high value for low incremental cost |
| Item detail panel with comments/activity feed | Collaboration is core to the pitch; without it, boards are just spreadsheets |
| Activity log per board | Trust and accountability — "who changed what" is a baseline expectation |
| Auth (signup/login), workspace invites | Can't have multi-user collaboration without accounts and access |
| Roles: Owner/Admin, Member, Guest/Viewer | Minimum viable permission model to safely include guests |
| Search, filter, sort, grouping | Boards become unusable at scale without these; needed even at MVP board sizes |
| Bulk actions (multi-select, bulk status update) | High-frequency real-world action; cheap to add once table view exists |
| Seed data / working local demo | Needed to validate the whole slice end-to-end this session |

### Phase 2 / Future

| Feature | Rationale for deferral |
|---|---|
| Calendar view | Needs date-column maturity and is a rendering-only addition once data model is stable |
| Timeline/Gantt view | Higher complexity (dependencies, drag-resize); not needed to validate core mechanic |
| Dashboard view with widgets | Depends on having enough real board data to make widgets meaningful |
| Timeline column type, Priority column, Files/attachments | Nice-to-have column types; MVP column set already proves the customizable-column mechanic |
| Formula/computed column | Stretch goal explicitly called out as such; meaningful complexity for a later phase |
| Full rule-based automation engine | MVP ships a stub; real automation needs its own design pass |
| Recurring items / due date reminders | Depends on a notification system not yet justified at MVP scale |
| @mentions + notifications | Comments ship in MVP; @mentions/notifications are an enhancement layer on top |
| Saved views | Depends on filter/sort/group already existing and being used |
| Real external integrations (Slack, calendar, etc.) | Explicitly out of scope per stated constraints |

## 4. Key Entities (Plain Language)

- **User** — a person with an account; belongs to one or more Workspaces with a Role.
- **Workspace** — the top-level container for a team/company; owns Boards and Members.
- **Board** — a project or tracked area of work within a Workspace; owns Groups and Columns.
- **Group** — a named section within a Board (e.g. "To Do", "In Progress"); owns Items.
- **Item** — a single row/task within a Group; holds a value for each Column defined on the Board.
- **Column** — a field definition on a Board (type: status, people, date, text, number, checkbox, dropdown); Items store a value per Column.
- **Comment** — a message attached to an Item, part of that Item's activity feed.
- **ActivityLogEntry** — a record of a change made on a Board (who, what, when) — includes item edits, status changes, member changes.
- **Membership** — the relationship between a User and a Workspace/Board, carrying a Role (Owner/Admin, Member, Guest/Viewer).

**Relationships (plain language):**
Workspace has many Boards. Board has many Groups and many Columns. Group has many Items. Item has one value per Column on its Board, plus many Comments and contributes to the Board's ActivityLog. User has many Memberships, each tying them to a Workspace (and optionally scoped further to specific Boards for Guests).

## 5. Success Criteria — "Done" for This Session's MVP

By the end of this session, the following should be true:
1. A user can sign up, log in, and land on a workspace.
2. A user can create a board, add a group, add an item, and edit a column value — and it persists after refresh.
3. The same board can be viewed in both Table and Kanban view, showing consistent data.
4. Changing an item's status is reflected in the activity log.
5. An item detail panel supports adding and viewing comments.
6. A second user can be invited to a workspace and access it according to their assigned role.
7. Search, filter, sort, and bulk status update work on the table view.
8. The app runs locally end-to-end via documented commands, backed by seeded sample data.

---

**Assumptions made (flagging per ground rules):** app name "TeamGrid" is a placeholder; stack is React+TypeScript / Node.js+Express / PostgreSQL; local dev only; simple email/password auth; teams of 5–20; no external integrations in MVP; automations ship as a stub only. Let me know if any of these should change before I move to the README.
