# CIS 3339 Homework 1 — Student Management System

A full-stack app for managing students, courses and enrollments.

- **Frontend:** Vue 3 (Composition API with `<script setup>`), Vue Router, Pinia, built with Vite
- **Backend:** Node.js + Express 5 REST API
- **Database:** MongoDB Community Edition (local) through Mongoose

The original assignment instructions are kept in [`docs/ASSIGNMENT.md`](docs/ASSIGNMENT.md).

---

## Quick start

With MongoDB running locally, from the project root:

```bash
npm install
npm run build
npm start
```

Then open **<http://localhost:3000>** in a browser.

No database setup is needed. On startup the server connects to MongoDB and creates the
`cis3339_homework1` database, its `students`, `courses` and `enrollments` collections, and all
indexes automatically, even if the database is empty or doesn't exist yet.

---

## Required software

| Software | Version |
| --- | --- |
| Node.js | 20.19 or newer (22 LTS recommended) |
| npm | Comes with Node.js |
| MongoDB Community Edition | 6.0 or newer, running locally on the default port `27017` |
| A modern web browser | Chrome, Edge, Firefox or Safari |

## Environment variables

The real `.env` file is committed in the project root. It holds no secrets, only the local
connection string:

| Variable | Value in `.env` | Purpose |
| --- | --- | --- |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/cis3339_homework1` | Local MongoDB database (created automatically) |
| `PORT` | `3000` | Port the Express server listens on |

## Starting MongoDB Community Edition

Start MongoDB before running `npm start` (if it starts later, the server keeps retrying every
5 seconds and connects as soon as MongoDB is up).

- **Windows:** MongoDB installs as a Windows service that starts automatically. If it isn't
  running, open *Services* and start **MongoDB Server**, or run `net start MongoDB` in an
  Administrator terminal.
- **macOS (Homebrew):** `brew services start mongodb-community`
- **Linux (systemd):** `sudo systemctl start mongod`

Check that it is running with `mongosh --eval "db.runCommand({ ping: 1 })"`.

## Install, build and run

All commands run from the project root (the folder containing this README). There is a single
`package.json` for both the frontend and the backend.

| Step | Command | What it does |
| --- | --- | --- |
| Install dependencies | `npm install` | Installs Vue, Vite, Express, Mongoose, etc. |
| Production build | `npm run build` | Compiles the Vue app into `dist/` |
| Start the server | `npm start` | Runs `node backend/server.js`, which serves the API and `dist/` |
| Open the app | <http://localhost:3000> | Every page, including refreshes of `/students`, `/courses` and `/enrollments` |

Stop the server with `Ctrl+C`. Data stays in MongoDB, so it is still there after a restart.

### Development mode (optional)

For hot reloading while editing, run these in two terminals:

```bash
npm run dev:server   # Express API on http://localhost:3000 (restarts on changes)
npm run dev          # Vite dev server on http://localhost:5173 (proxies /api to port 3000)
```

---

## Features

**Students** (`/students`)
- Add a student (name, student ID, phone, ZIP) with inline validation
- Duplicate student IDs are rejected
- Search by partial name (case-insensitive) or exact student ID
- List all students; delete a student, which also removes their enrollments

**Courses** (`/courses`)
- Add a course (course ID, name); IDs are normalized (`cis  3339` becomes `CIS 3339`)
- Duplicate course IDs are rejected
- List all courses with the number of enrolled students
- Delete a course, which also removes its enrollments; jump to a course's roster

**Enrollments** (`/enrollments`)
- Pick a student and a course from dropdowns filled from the database
- Duplicate enrollments are rejected
- Pick a course to list every enrolled student; remove a student from a course
- The selected course is kept in the URL (`/enrollments?course=CIS%203339`), so a refresh keeps it

**Interface**
- Consistent layout, header navigation and styling across all views
- Responsive: two-column layouts collapse on tablets, and tables turn into labelled cards on phones
- Accessible: labelled controls, `aria-invalid`/`aria-describedby` on fields, a skip link,
  focus moved to the new page on navigation, keyboard-friendly confirmation dialogs, and live
  regions for status messages
- Loading, success (toasts), validation, error and empty-data states everywhere

---

## Project structure

```
.
├── .env                     # Local MongoDB URI and port (committed on purpose)
├── package.json             # One package for frontend + backend
├── vite.config.js           # Builds frontend/ into dist/
├── backend/
│   ├── server.js            # Entry point: starts Express and connects to MongoDB
│   ├── app.js               # Express app: /api routes, static dist/, history fallback
│   ├── config.js            # Loads .env
│   ├── db.js                # Connection with retry; creates collections and indexes
│   ├── models/              # Mongoose schemas: Student, Course, Enrollment
│   ├── routes/              # REST endpoints: students, courses, enrollments, stats
│   └── lib/                 # Error handling, serializers, helpers
├── frontend/
│   ├── index.html
│   ├── public/favicon.svg
│   └── src/
│       ├── main.js          # Creates the app with Pinia and Vue Router
│       ├── App.vue          # Layout shell
│       ├── router/          # Routes: /, /students, /courses, /enrollments, 404
│       ├── stores/          # Pinia: students, courses, enrollments, notifications, confirm
│       ├── api/client.js    # fetch wrapper for the REST API
│       ├── composables/     # useForm (shared form state and validation)
│       ├── components/      # base/, layout/, students/, courses/, enrollments/
│       ├── views/           # One view per route
│       ├── utils/           # Validators and formatting helpers
│       └── assets/main.css  # Global styles
├── docs/ASSIGNMENT.md       # Original assignment instructions
└── images/                  # Reference screenshots from the assignment
```

## Data model

| Collection | Fields | Rules |
| --- | --- | --- |
| `students` | `studentId`, `name`, `phone`, `zip`, timestamps | All required; `studentId` is 1–10 digits and **unique**; phone has 7–15 digits; ZIP is `12345` or `12345-6789` |
| `courses` | `courseId`, `name`, timestamps | Both required; `courseId` is normalized to uppercase and **unique** |
| `enrollments` | `student` (ref), `course` (ref), timestamps | Both must reference existing records; the pair `(student, course)` is **unique** |

Uniqueness is enforced by MongoDB unique indexes, so duplicates are rejected even if two requests
arrive at the same time. Deleting a student or course also deletes its enrollments.

## REST API

All responses are JSON. Errors look like `{ "error": "message", "fields": { "field": "message" } }`.

| Method | Endpoint | Description | Success | Errors |
| --- | --- | --- | --- | --- |
| GET | `/api/health` | Server and database status | 200 | — |
| GET | `/api/stats` | Counts of students, courses and enrollments | 200 | 503 |
| GET | `/api/students?search=jo` | All students, or those matching a name/ID | 200 | 503 |
| GET | `/api/students/:studentId` | One student | 200 | 404 |
| POST | `/api/students` | Add `{ name, studentId, phone, zip }` | 201 | 400, 409 |
| DELETE | `/api/students/:studentId` | Delete a student and their enrollments | 200 | 404 |
| GET | `/api/courses` | All courses with `enrollmentCount` | 200 | 503 |
| GET | `/api/courses/:courseId` | One course | 200 | 404 |
| POST | `/api/courses` | Add `{ courseId, name }` | 201 | 400, 409 |
| DELETE | `/api/courses/:courseId` | Delete a course and its enrollments | 200 | 404 |
| GET | `/api/enrollments?courseId=CIS%203339` | A course's roster | 200 | 400, 404 |
| GET | `/api/enrollments?studentId=1001` | A student's courses | 200 | 400, 404 |
| POST | `/api/enrollments` | Enroll `{ studentId, courseId }` | 201 | 400, 404, 409 |
| DELETE | `/api/enrollments/:id` | Remove one enrollment | 200 | 400, 404 |

If MongoDB is unreachable, API calls return **503** with a clear message instead of hanging.

---

## Testing checklist

1. **Students:** add John (1001, 555-1234, 77001) and Jane (1002, 555-5678, 77002). Search
   "John". Try adding ID 1001 again (rejected). Delete John.
2. **Courses:** add `CIS 3339` "Enterprise Applications Development" and `CIS 3368` "Advanced
   Object-Oriented Programming". Try `cis 3339` again (rejected as a duplicate).
3. **Enrollments:** enroll two students in `CIS 3339`; try one again (rejected); pick `CIS 3339`
   in *Course roster* and see both students. Delete a student or the course and confirm the
   enrollments are gone.
4. **Persistence:** stop the server (`Ctrl+C`), run `npm start` again and refresh; the data is
   still there. Inspect with `mongosh cis3339_homework1 --eval "db.students.find()"`.
5. **Production build:** `npm run build`, `npm start`, open <http://localhost:3000>, and refresh on
   `/courses` to confirm there is no 404.

## Troubleshooting

- **"The database is not available"** — MongoDB isn't running or isn't on port 27017. Start it
  (see above); the server reconnects automatically.
- **"The frontend has not been built yet"** — run `npm run build`, then `npm start`.
- **Port 3000 already in use** — stop the other process or change `PORT` in `.env`.
