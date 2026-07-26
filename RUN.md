# TeamGrid — Run & Verify

This walks through getting TeamGrid running locally and checking it against the
"Done" criteria in `blueprint.md` §5.

## Option A: Docker Compose (fastest)

From the repo root, with Docker running:

```bash
docker compose up --build
```

This starts Postgres, the backend (runs `prisma db push` to sync the schema
on boot, then serves the API + Socket.io on `http://localhost:4000`), and the
frontend (nginx serving the production build on `http://localhost:5173`).

Seed demo data once the stack is up:

```bash
docker compose exec backend npx prisma db seed
```

Then skip to [§4 below](#4-verify-against-blueprintmd-5) to verify. To stop:
`docker compose down` (add `-v` to also drop the Postgres volume).

Note: the backend container uses `prisma db push` rather than versioned
migrations, since no `prisma/migrations/` history has been generated yet (see
Option B below if you want one). Fine for this project's local-dev scope;
switch `backend/docker-entrypoint.sh` to `prisma migrate deploy` if you later
commit real migrations.

## Option B: npm, one service at a time

### 1. Start Postgres

Any local Postgres 16 works. Example with Docker:

```bash
docker run --name teamgrid-pg -e POSTGRES_PASSWORD=postgres -p 5432:5432 -d postgres:16
createdb -h localhost -U postgres teamgrid_dev
```

### 2. Configure and migrate the backend

```bash
cd backend
cp .env.example .env   # defaults match the docker command above
npm install
npx prisma migrate dev --name init
npx prisma db seed
npm run dev             # http://localhost:4000
```

Seeded accounts (see `prisma/seed.ts`): `owner@teamgrid.dev` / `password123`
(Owner) and `member@teamgrid.dev` / `password123` (Member), both in the "Acme
Inc" workspace with a "Product Launch" board already populated.

### 3. Start the frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev              # http://localhost:5173
```

## 4. Verify against blueprint.md §5

1. **Sign up / log in / land on a workspace** — visit `http://localhost:5173`,
   sign up a new account (or log in as a seeded user), confirm you land on
   `/workspaces` (or auto-navigate into the single workspace).
2. **Create board → group → item → edit a column value, persists after
   refresh** — from the workspace page, create a board, add a group, add an
   item, edit its Status cell, then reload the page and confirm the value is
   still there.
3. **Table and Kanban views show consistent data** — toggle the view switch
   on a board; the same items should appear grouped by group (Table) and by
   status (Kanban), and editing status in Kanban (drag a card to a new lane)
   updates the Table view too.
4. **Status change reflected in activity log** — change an item's Status cell
   and watch the Activity panel on the right update live with an
   `item.status_changed` entry.
5. **Item detail panel comments** — click an item's name to open its detail
   panel, add a comment, confirm it appears in the list.
6. **Invite a second user, role enforced** — as the Owner, open workspace →
   Invite, invite an email with role Guest. Log in as that user (sign up
   first if the email hadn't registered) and confirm board-creation controls
   are hidden and destructive actions are rejected.
7. **Search / filter / sort / bulk update on table view** — use the board
   toolbar to search by name, filter by status, sort by name; select several
   items via their checkboxes and apply a bulk status update.
8. **Runs locally end-to-end via documented commands, seeded data** — steps
   1–3 above are exactly this.

## Notes / known gaps

- Automation is a stub per `flows.md` §3: it only writes an
  `automation.stub_triggered` activity log entry if an `AutomationRule` row
  exists for the board — there's no UI yet to create one, so exercise it via
  `npx prisma studio` if you want to see it fire.
- This was verified with `tsc`/`vite build` (both clean) and a health-check
  boot of the compiled backend; the full request flow (signup → board →
  item → realtime update) has **not** been run end-to-end in this
  environment because no local Postgres/Docker was available here — run
  through the checklist above once you have Postgres running.
