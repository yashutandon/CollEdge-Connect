# Task Tracker

A production-grade task tracker built with the MERN stack (MongoDB, Express, React, Node) and TypeScript end-to-end.

```
task-tracker/
├── server/   REST API — Node.js + Express 5 + Mongoose, TypeScript, functional style
└── client/   React 19 + Vite + TypeScript, Tailwind CSS v4
```

## Features

- Full CRUD on tasks (create, read, update, delete)
- Filtering by status and priority, full-text search, sorting, and pagination
- Client- and server-side form validation (Zod on the backend, mirrored checks on the frontend)
- Optimistic UI updates — the list updates instantly without a page refresh, with rollback on failure
- Toast notifications for every create/update/delete outcome
- Responsive layout, down to mobile
- Centralized error handling with a consistent JSON error shape
- Strict TypeScript on both ends (`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, etc.)
- Reusable component library (buttons, form fields, modal, confirm dialog, empty states)

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS v4 |
| Icons | lucide-react, react-icons |
| HTTP client | axios |
| Notifications | react-hot-toast |
| Backend | Node.js, Express 5 (functional handlers, no classes) |
| Database | MongoDB + Mongoose 9 |
| Validation | Zod (backend), mirrored validation utilities (frontend) |
| Security | helmet, cors, express-rate-limit |

## Prerequisites

- Node.js 20+
- A MongoDB instance — either local (`mongodb://localhost:27017`) or a hosted cluster (e.g. MongoDB Atlas)

## Getting started

### 1. Backend

```bash
cd server
cp .env.example .env     # then edit MONGODB_URI if needed
npm install
npm run dev              # starts the API on http://localhost:5000
```

Optional: seed some sample tasks to see the UI populated right away:

```bash
npm run seed
```

### 2. Frontend

```bash
cd client
npm install
npm run dev               # starts the app on http://localhost:5173
```

The dev server proxies `/api/*` requests to `http://localhost:5000` (configured in `vite.config.ts`), so no extra setup is needed for local development. For a production deployment where the frontend and backend live on different origins, set `VITE_API_BASE_URL` in `client/.env` (see `client/.env.example`).

### 3. Open the app

Visit `http://localhost:5173`.

## API reference

All endpoints are prefixed with `/api`. Responses follow a consistent envelope:

```json
{ "success": true, "data": {}, "meta": { "total": 0, "page": 1, "limit": 20, "totalPages": 1 } }
```

```json
{ "success": false, "message": "Validation failed", "errors": { "title": ["Title is required"] } }
```

| Method | Route | Description |
|---|---|---|
| GET | `/api/health` | Health check |
| GET | `/api/tasks` | List tasks — query params: `status`, `priority`, `search`, `sortBy`, `order`, `page`, `limit` |
| GET | `/api/tasks/stats` | Aggregate counts by status/priority and overdue count |
| GET | `/api/tasks/:id` | Get a single task |
| POST | `/api/tasks` | Create a task |
| PATCH | `/api/tasks/:id` | Update a task (partial) |
| DELETE | `/api/tasks/:id` | Delete a task |

### Task shape

```ts
{
  id: string;
  title: string;            // 3–120 chars, required
  description: string;      // up to 2000 chars
  status: 'todo' | 'in_progress' | 'done';
  priority: 'low' | 'medium' | 'high';
  dueDate: string | null;   // ISO date
  tags: string[];           // up to 10, each up to 30 chars
  createdAt: string;
  updatedAt: string;
}
```

## Backend architecture

```
server/src/
├── config/        env validation (zod) + MongoDB connection
├── models/        Mongoose schemas
├── validators/    zod request schemas (body/query/params)
├── middlewares/    validation + centralized error handling
├── controllers/   thin HTTP layer — reads req.validated, calls services, sends response
├── services/      business logic + DB queries, returns plain DTOs
├── routes/        route wiring
├── types/         shared TypeScript types
├── utils/         logger, ApiError, asyncHandler, response helpers, seed script
├── app.ts         Express app: security middleware, routes, error handling
└── server.ts      entry point, graceful shutdown
```

Request flow: `routes → validate middleware (zod) → controller → service → Mongoose model`. Errors thrown anywhere in that chain are caught by `asyncHandler` and forwarded to the centralized `errorHandler`, which normalizes Mongoose, Zod, and custom `ApiError` failures into the same JSON shape.

All handlers are plain functions — no classes — per the brief.

## Frontend architecture

```
client/src/
├── api/            axios instance + typed task API calls
├── components/
│   ├── common/     Button, form fields, Modal, ConfirmDialog, EmptyState, Spinner
│   ├── tasks/       TaskRow, TaskList, TaskFilterBar, TaskForm, TaskModal, badges, Pagination
│   └── layout/      Header, Sidebar
├── hooks/          useTasks (list + CRUD state), useTaskStats, useDebouncedValue
├── pages/          TaskTrackerPage — composes everything
├── types/          shared Task types matching the API contract
└── utils/          form validation helpers
```

`useTasks` owns the task list, active filters, and CRUD actions; it updates local state immediately on success (no full reload) and rolls back on failure. Search input is debounced (350ms) before it's applied as a filter so the API isn't hit on every keystroke.

## Design notes

The UI favors a calm, ledger-style layout over a card-grid dashboard: each task row carries a colored "status spine" instead of a status pill, so the whole list reads at a glance. Display type is set in Sora, body text in Inter, and dates/counts in JetBrains Mono to give metadata a more precise, instrument-panel feel.

## Scripts reference

**server/**
| Script | Purpose |
|---|---|
| `npm run dev` | Start the API with hot reload (tsx watch) |
| `npm run build` | Type-check and compile to `dist/` |
| `npm start` | Run the compiled server (`dist/server.js`) |
| `npm run typecheck` | Type-check without emitting |
| `npm run lint` | Lint with ESLint |
| `npm run seed` | Populate the database with sample tasks |

**client/**
| Script | Purpose |
|---|---|
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Type-check and build for production |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Lint with ESLint |
