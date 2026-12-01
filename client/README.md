# SmartRelief SL – Client

React (Vite) + Tailwind CSS frontend for the admin and teacher portals.

## Run it

```bash
cd client
npm install
cp .env.example .env      # VITE_USE_MOCKS=true works with no backend
npm run dev               # http://localhost:5173
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Dev server with hot reload. `/api` is proxied to the Express server on :5000. |
| `npm run build` | Production build into `dist/` (what Vercel serves). |
| `npm run lint` | ESLint, including the React Hooks rules. |
| `npm test` | Vitest unit and component tests. |

## Sample data vs real API

`VITE_USE_MOCKS=true` (the default) uses `src/services/mockData.js`, which mirrors
`server/prisma/schema.prisma` and the names in `server/prisma/seed.js`. Set it to
`false` once the CRUD endpoints exist; screens don't change because they only call
the functions in `src/services/`.

## Folder layout

```text
src/
├── components/
│   ├── layout/      # AppLayout, Sidebar, Topbar, PageHeader
│   └── ui/          # Button, Modal, Drawer, StatCard, WorkloadBar, StatusBadge, …
├── constants/       # schedule.js: periods, interval, relief cap (one source of truth)
├── features/
│   ├── master-data/ # SRSL-37/38/98: School Data Management + Staff Inspector
│   └── timetable/   # SRSL-99: Master Timetable grid
├── hooks/           # useAsync, useDebounce
├── pages/           # placeholders for screens other tasks will build
├── services/        # api.js (fetch + JWT) and one service file per resource
└── utils/           # pure, unit-tested helpers (stats, timetable, validation, csv)
```

## For teammates

- **Login (SRSL-29/31):** replace `src/pages/LoginPlaceholder.jsx`. After a successful
  login call `localStorage.setItem(TOKEN_STORAGE_KEY, token)` (from `services/api.js`);
  every API request then sends `Authorization: Bearer <token>`.
- **New screens:** swap the matching `PlaceholderPage` route in `src/App.jsx`.
- **CSV import (SRSL-42):** route `/registry/import` is reserved; the registry and
  timetable "Import/Upload CSV" buttons already link to it.
