# TeamGrid

A lightweight, Monday.com-style project management app. Organize work into Workspaces → Boards → Groups → Items, with customizable columns, Table and Kanban views, comments, activity logs, and role-based access — built to run entirely on your local machine.

## Tech Stack

| Layer | Choice | Version |
|---|---|---|
| Frontend | React | 18.x |
| Frontend language | TypeScript | 5.x |
| Frontend build tool | Vite | 5.x |
| Frontend state/data | React Query (TanStack Query) + React Context | 5.x |
| Backend | Node.js | 20.x (LTS) |
| Backend framework | Express | 4.x |
| Backend language | TypeScript | 5.x |
| Database | PostgreSQL | 16.x |
| ORM | Prisma | 5.x |
| Auth | JWT (email/password, bcrypt hashing) | — |
| Package manager | npm | 10.x |

## Prerequisites

- Node.js 20.x or later ([nvm](https://github.com/nvm-sh/nvm) recommended)
- PostgreSQL 16.x running locally (or via Docker)
- npm 10.x (bundled with Node 20)

## Setup Instructions

```bash
# 1. Clone the repo
git clone <repo-url> teamgrid
cd teamgrid

# 2. Install dependencies (both apps)
cd backend && npm install
cd ../frontend && npm install
cd ..

# 3. Configure environment variables
cp backend/.env.example backend/.env
# Edit backend/.env and set DATABASE_URL, JWT_SECRET

cp frontend/.env.example frontend/.env
# Edit frontend/.env and set VITE_API_URL (default: http://localhost:4000)

# 4. Create the database
createdb teamgrid_dev

# 5. Run migrations
cd backend
npx prisma migrate dev

# 6. Seed sample data (one workspace, one board, groups, items)
npx prisma db seed
cd ..
```

### Example `backend/.env`

```
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/teamgrid_dev"
JWT_SECRET="replace-with-a-long-random-string"
PORT=4000
```

### Example `frontend/.env`

```
VITE_API_URL=http://localhost:4000
```

## Folder Structure Overview

```
teamgrid/
├── backend/
│   ├── src/
│   │   ├── routes/          # Express route handlers per resource
│   │   ├── controllers/     # Request handling + validation
│   │   ├── services/        # Business logic
│   │   ├── middleware/      # Auth, error handling
│   │   ├── db/               # Prisma client instance
│   │   └── server.ts         # App entry point
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/       # Shared UI components
│   │   ├── features/         # Board, Item, Auth, Workspace modules
│   │   ├── views/            # Table view, Kanban view
│   │   ├── api/              # API client + React Query hooks
│   │   ├── context/          # Auth/session context
│   │   └── main.tsx
│   └── package.json
├── blueprint.md
├── README.md
├── architecture.md
├── flows.md
└── RUN.md
```

## Available Scripts

**Backend** (run from `backend/`):
| Script | Purpose |
|---|---|
| `npm run dev` | Start backend in watch mode |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run compiled build |
| `npm run test` | Run backend test suite |
| `npm run lint` | Lint backend source |
| `npx prisma studio` | Browse the database visually |

**Frontend** (run from `frontend/`):
| Script | Purpose |
|---|---|
| `npm run dev` | Start Vite dev server |
| `npm run build` | Production build |
| `npm run preview` | Preview production build locally |
| `npm run test` | Run frontend test suite |
| `npm run lint` | Lint frontend source |

## Running Frontend and Backend Together

Open two terminal tabs:

```bash
# Terminal 1
cd backend && npm run dev
# → API running at http://localhost:4000

# Terminal 2
cd frontend && npm run dev
# → App running at http://localhost:5173
```

Visit `http://localhost:5173`, sign up for an account, and you should land on a seeded demo workspace.

---

Next: see `architecture.md` for system design, `flows.md` for user flow diagrams, and `RUN.md` for final end-to-end verification steps.
