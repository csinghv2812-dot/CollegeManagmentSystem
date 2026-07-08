# College Management System — Frontend

React + Vite + Tailwind CSS frontend for the College Management System backend.

## Setup

```bash
npm install
npm run dev
```

The app runs at `http://localhost:5173` by default.

## Backend connection

This frontend expects the backend to be running at `http://localhost:3000/api`
(configured in `.env` via `VITE_API_BASE_URL`). Update `.env` if your backend
runs elsewhere.

Make sure the backend server is started (`npm start` / `node server.js` in the
Backend project) and its database is migrated/seeded before logging in.

## Getting your first login

The backend has no seed data. To get started:

1. Go to `/register` and create an **Admin** account.
2. Log in as Admin, then create Departments → Courses → Subjects.
3. Use **Users → Add User** to create Faculty/Student login accounts (role only,
   no profile yet).
4. Use **Faculty → Add Faculty** / **Students → Add Student** to link those user
   accounts to full Faculty/Student profile records — only unlinked users of the
   matching role appear in that dropdown.
5. Faculty and Student users can then log in and see their role-specific views.

## Build for production

```bash
npm run build
```

Output is written to `dist/`.

## Project structure

```
src/
├── api/          Axios wrappers, one file per backend resource
├── components/   Shared UI (common/) and app shell (layout/)
├── context/      Auth + Toast global state
├── hooks/        useAuth, useFetch, useDebounce
├── pages/        One folder per feature area
├── utils/        Constants (enums) and formatters
├── App.jsx       Route definitions
└── main.jsx      Entry point
```
