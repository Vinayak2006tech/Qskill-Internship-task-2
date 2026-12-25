# EventSphere

A full-stack event management platform built with **React, Vite, Tailwind CSS** (`/client`) and **Node.js, Express, MongoDB/Mongoose, JWT, bcryptjs** (`/server`), following the Stitch design system in [`/design`](design/stitch_eventsphere_event_management_platform/eventsphere/DESIGN.md).

---

## Features

- **Authentication & Roles**: JWT authentication with `user` and `admin` roles. Public registration always assigns `user`. Sessions persist across page reloads and automatically log out on expired/invalid tokens.
- **Event Management**:
  - Public browsing of `approved` events with search by title, date-range filtering, and location filtering.
  - Authenticated users can create events (submitted as `pending`) and edit or delete their own events.
  - Non-admin edits reset event status to `pending` for re-approval; capacity cannot be lowered below current registrations.
  - Unapproved (`pending` / `rejected`) events are visible only to their owner or an admin.
- **Atomic Seat Reservations**:
  - Users can register for approved, upcoming events with duplicate prevention (compound unique index) and atomic conditional capacity enforcement (`registeredCount < capacity`) to prevent overbooking under concurrent requests.
  - Cancelling a registration atomically frees a seat.
- **Admin Moderation Panel**:
  - View pending event queue, live counts (`Pending Review`, `Approved`, `Rejected`, `Queued Capacity`), and approve or reject submissions.

---

## Project Structure

```text
├── design/                 # Extracted Stitch DESIGN.md, code.html, and screen.png
├── server/                 # Node.js + Express + Mongoose API
│   ├── src/
│   │   ├── models/         # User, Event, Registration schemas
│   │   ├── middleware/     # JWT auth, admin guard, error handler
│   │   ├── routes/         # auth, events, registrations, admin routes
│   │   ├── utils/          # validation & date helpers
│   │   ├── app.js          # Express app
│   │   ├── index.js        # Server entrypoint
│   │   ├── seedData.js     # Admin + sample future events
│   │   └── seed.js         # CLI seed script
│   ├── tests/              # Automated integration & concurrency tests
│   └── .env.example
├── client/                 # React + Vite + Tailwind CSS frontend
│   ├── src/
│   │   ├── api/            # Fetch wrapper with JWT & 401 handling
│   │   ├── components/     # Navbar, Footer, AmbientBackground, States, ProtectedRoute
│   │   ├── context/        # AuthContext, ToastContext (toasts & confirm modals)
│   │   ├── pages/          # Landing, Browse, Details, Auth, Create/Edit, Dashboard, Admin
│   │   └── utils/          # Date/time formatting & cover image helpers
│   └── .env.example
└── README.md
```

---

## Setup & Running Locally

### Prerequisites
- **Node.js** v18+ and **npm**
- **MongoDB** (local `mongod` or MongoDB Atlas URI), or `USE_MEMORY_DB=true` for zero-setup in-memory MongoDB during local development.

### 1. Backend Setup (`/server`)

```bash
cd server
npm install
cp .env.example .env
```

Edit `server/.env` with your MongoDB URI, `JWT_SECRET`, and admin credentials:

```env
PORT=5001
MONGODB_URI=mongodb://127.0.0.1:27017/eventsphere
JWT_SECRET=replace_with_a_strong_secret_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
ADMIN_NAME=EventSphere Admin
ADMIN_EMAIL=admin@eventsphere.io
ADMIN_PASSWORD=AdminPassword123!
```

Seed the database (creates the admin user from `.env` and sample future-dated events):

```bash
npm run seed
```

Start the backend server:

```bash
npm run dev
```

The API will run at `http://localhost:5001`.

### 2. Frontend Setup (`/client`)

```bash
cd client
npm install
cp .env.example .env
```

Ensure `client/.env` points to your backend API:

```env
VITE_API_URL=http://localhost:5001/api
```

Start the frontend dev server:

```bash
npm run dev
```

Open `http://localhost:5173` (or the port printed by Vite) in your browser.

---

## Running Backend Tests

The test suite uses Node's built-in test runner, `supertest`, and `mongodb-memory-server` to test authentication, role restrictions, visibility rules, permissions, atomic overbooking under concurrency, and admin moderation:

```bash
cd server
npm test
```

---

## API Documentation

Base URL: `/api`

### Health
- `GET /api/health` — Service health check.

### Authentication (`/api/auth`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new user (`role` is always forced to `user`). Body: `{ name, email, password }`. |
| `POST` | `/api/auth/login` | Public | Authenticate user and return `{ token, user }`. Body: `{ email, password }`. |
| `GET` | `/api/auth/me` | Bearer | Return the currently authenticated user `{ user }`. |

### Events (`/api/events`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/events` | Public | List `approved` events. Query params: `search` (title), `location`, `startDate`, `endDate`. |
| `GET` | `/api/events/my` | Bearer | List all events created by the authenticated user. |
| `GET` | `/api/events/:id` | Optional | Get event details and `isRegistered`. Unapproved events return `403` unless owner or admin. |
| `POST` | `/api/events` | Bearer | Create a new event (always created with `status: "pending"`). |
| `PUT` | `/api/events/:id` | Owner/Admin | Update event. Capacity cannot be `< registeredCount`. Non-admin edits reset `status` to `"pending"`. |
| `DELETE` | `/api/events/:id` | Owner/Admin | Delete an event and its registrations. |

### Registrations (`/api/registrations`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/registrations/my` | Bearer | List the current user's active registrations with populated event details. |
| `POST` | `/api/registrations/:eventId` | Bearer | Atomically register for an `approved`, upcoming event (`409` if duplicate, `400` if full/past/unapproved). |
| `DELETE` | `/api/registrations/:eventId` | Bearer | Cancel registration and atomically free a seat. |

### Admin (`/api/admin`)
All admin endpoints require `role === "admin"`.

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/events/pending` | Admin | List pending events (optional `?search=` filter). |
| `GET` | `/api/admin/stats` | Admin | Return `{ pendingCount, approvedCount, rejectedCount, queuedCapacity }`. |
| `PATCH` | `/api/admin/events/:id/approve` | Admin | Approve a pending event (`status: "approved"`). |
| `PATCH` | `/api/admin/events/:id/reject` | Admin | Reject a pending event (`status: "rejected"`). |
# Qskill-Internship-task-2
# Qskill-Internship-task-2
