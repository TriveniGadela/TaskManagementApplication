# TaskFlow — Full-Stack Task Management Application

A production-ready, full-stack Task Management Application built for **Shnoor LLC**, integrating the existing React + TypeScript + Vite frontend with a complete Node.js, Express, TypeScript, and MongoDB Atlas REST API backend.

---

## 1. Technology Stack

### Backend
- **Runtime & Framework:** Node.js, Express.js, TypeScript
- **Database & ODM:** MongoDB Atlas, Mongoose (with ObjectId references, validation, and indexes)
- **Authentication & Security:** JWT (`jsonwebtoken`), `bcrypt` password hashing, `helmet`, `cors`, `express-rate-limit`
- **Validation & Logging:** Zod schema validation, Morgan HTTP request logging
- **Testing:** Vitest, Supertest, MongoDB Memory Server

### Frontend
- **Framework:** React 19, TypeScript, Vite 8, Tailwind CSS 4
- **Routing & State:** React Router DOM 7, React Context API (`AuthContext`, `TaskContext`, `TimerContext`)
- **Forms & HTTP:** React Hook Form, Axios (with JWT & 401 expiry interceptors)
- **Visualization & UI:** Recharts, Lucide React, React Hot Toast

---

## 2. Project Structure

```text
TaskManagementApplication/
├── .gitignore
├── README.md
├── backend/
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   ├── tsconfig.json
│   ├── vitest.config.ts
│   ├── src/
│   │   ├── config/          # Environment validation & MongoDB Atlas connection
│   │   ├── models/          # Mongoose schemas: User, Task, Comment, Notification, ActivityLog
│   │   ├── validators/      # Zod request validation schemas
│   │   ├── middleware/      # JWT auth, RBAC authorize, Zod validator, rate limiter, error handler
│   │   ├── services/        # Business logic for auth, tasks, users, dashboard, comments, notifications
│   │   ├── controllers/     # Express route handlers
│   │   ├── routes/          # Modular REST API route definitions
│   │   ├── utils/           # ApiError, ApiResponse, asyncHandler, dateUtils, jwt, seed
│   │   ├── types/           # Shared TypeScript interfaces
│   │   ├── app.ts           # Express app composition
│   │   └── server.ts        # HTTP server & graceful shutdown
│   └── tests/               # Integration test suite (Vitest + Supertest)
└── frontend/
    ├── .env
    ├── .env.example
    ├── package.json
    └── src/
        ├── context/         # AuthContext, TaskContext, TimerContext
        ├── services/        # Centralized Axios client + auth, task, user, dashboard, comment, notification services
        ├── pages/           # Login, Register, Dashboard, MyTasks, KanbanBoard, Calendar, FocusTimer, Settings
        ├── components/      # Layout, common UI, dashboard charts, TaskForm
        └── types/           # TypeScript interfaces for tasks, auth, analytics, comments, notifications
```

---

## 3. MongoDB Atlas Setup

1. Create a free or dedicated cluster in [MongoDB Atlas](https://www.mongodb.com/atlas).
2. In **Database Access**, create a database user with read/write permissions and save the username and password.
3. In **Network Access**, add your IP address (or `0.0.0.0/0` for development).
4. Click **Connect -> Drivers**, copy your SRV connection string, and set it as `MONGODB_URI` in `backend/.env`:
   ```env
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/taskflow?retryWrites=true&w=majority&appName=TaskFlow
   ```
5. Never commit `.env` files or real database credentials to version control.

---

## 4. Environment Variables

### Backend (`backend/.env`)
Copy `backend/.env.example` to `backend/.env` and fill in your values:

| Variable | Description | Default / Example |
|---|---|---|
| `NODE_ENV` | Runtime environment | `development` |
| `PORT` | API server port | `3000` |
| `MONGODB_URI` | MongoDB Atlas connection string | `mongodb+srv://...` |
| `JWT_SECRET` | Secret key for signing JWTs (min 16 chars) | `replace_with_long_random_secret` |
| `JWT_EXPIRES_IN` | JWT token lifetime | `7d` |
| `CORS_ORIGIN` | Allowed frontend origin(s), comma-separated | `http://localhost:5173` |
| `RATE_LIMIT_WINDOW_MS` | General rate limit window in ms | `900000` |
| `RATE_LIMIT_MAX_REQUESTS` | Max general requests per window | `200` |
| `AUTH_RATE_LIMIT_MAX` | Max login/register attempts per 15m | `25` |

### Frontend (`frontend/.env`)
Copy `frontend/.env.example` to `frontend/.env` if missing:

| Variable | Description | Example |
|---|---|---|
| `VITE_API_BASE_URL` | Backend REST API base URL | `http://localhost:3000` |

---

## 5. Installation & Startup Instructions

### 1. Start the Backend
```bash
cd backend
npm install
cp .env.example .env   # On Windows PowerShell: Copy-Item .env.example .env
# Edit backend/.env with your MongoDB Atlas URI and JWT_SECRET
npm run dev
```
Optional: Seed initial demo users (`ADMIN`, `MANAGER`, `EMPLOYEE`) and sample tasks into an empty database:
```bash
npm run seed
```
Seeded credentials (if seeded):
- Admin: `anil@shnoor.com` / `Password123!`
- Manager: `priya@shnoor.com` / `Password123!`
- Employee: `rahul@shnoor.com` / `Password123!`

For production build:
```bash
npm run build
npm start
```

### 2. Start the Frontend
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## 6. Authentication Workflow & Role-Based Access Control

1. **Register / Login:** Users register at `POST /api/auth/register` (assigned `EMPLOYEE` role by default) or sign in at `POST /api/auth/login`. Passwords are hashed using `bcrypt` (12 salt rounds).
2. **JWT Token:** On success, the backend returns `{ user, token }`. The frontend stores `token` in `localStorage`, and the Axios request interceptor automatically attaches `Authorization: Bearer <token>` to every request.
3. **Token Verification & Expiry:** Protected backend routes verify the JWT and check that the user exists and has `status: 'active'`. If a token expires or is invalid (`401`), the frontend Axios interceptor clears local session state and redirects to `/login`.
4. **Role Permissions:**
   - `ADMIN`: Full access to all tasks, analytics, comments, and user role/status management.
   - `MANAGER`: Full access to team tasks, task assignment/reassignment, analytics, and team directory/list.
   - `EMPLOYEE`: Can create tasks and view/update/comment on tasks they created or are assigned to; can delete tasks they created.

---

## 7. REST API Endpoints

All endpoints return JSON in the consistent format:
```json
{
  "success": true,
  "message": "Optional message",
  "data": {},
  "meta": { "total": 10, "page": 1, "limit": 50, "totalPages": 1 }
}
```

### Health
- `GET /api/health` — API and MongoDB connection status.

### Authentication (`/api/auth`)
- `POST /api/auth/register` — Register a new user (`fullName`, `email`, `password`, `company?`).
- `POST /api/auth/login` — Authenticate and receive JWT (`email`, `password`).
- `POST /api/auth/logout` — Protected logout acknowledgement.
- `GET /api/auth/me` — Get current authenticated user profile.
- `PUT /api/auth/profile` — Update current user profile and theme preference.
- `PUT /api/auth/change-password` — Change current user password.

### Users (`/api/users`)
- `GET /api/users/me` — Get current authenticated user profile.
- `PUT /api/users/profile` — Update current user profile.
- `GET /api/users/directory` — List active team members for task assignment.
- `GET /api/users` — List users with search/role/status filters and pagination (`ADMIN`, `MANAGER`).
- `PATCH /api/users/:id/role` — Update a user's role (`ADMIN` only).
- `PATCH /api/users/:id/status` — Activate/deactivate a user (`ADMIN` only).

### Tasks (`/api/tasks`)
- `GET /api/tasks` — List authorized tasks with query params: `status`, `priority`, `scope` (`all|assigned|created|completed|overdue`), `search`, `sortBy` (`dueDate|priority|createdAt|title`), `sortOrder` (`asc|desc`), `page`, `limit`.
- `GET /api/tasks/:id` — Get single authorized task details.
- `POST /api/tasks` — Create a new task (`title`, `description?`, `priority`, `status`, `assignedTo?`, `assignee?`, `startDate?`, `dueDate`).
- `PUT /api/tasks/:id` — Update an existing task.
- `PATCH /api/tasks/:id/status` — Update task status (used by Kanban drag-and-drop; auto-manages `completionDate`).
- `PATCH /api/tasks/:id/assign` — Assign or reassign a task to a user.
- `DELETE /api/tasks/:id` — Delete an authorized task.

### Comments (`/api/tasks/:id/comments`, `/api/comments`)
- `GET /api/tasks/:id/comments` — List comments for an authorized task.
- `POST /api/tasks/:id/comments` — Add a comment to an authorized task (triggers notifications).
- `DELETE /api/comments/:id` — Delete a comment (author, `MANAGER`, or `ADMIN`).

### Dashboard (`/api/dashboard`)
- `GET /api/dashboard/stats` — Returns `stats` (`total`, `pending`, `inProgress`, `completed`, `overdue`, `assignedToMe`, `completionRate`), `statusDistribution`, `priorityDistribution`, `weeklyActivity`, `recentTasks`, `upcomingDeadlines`, and `recentActivities`.

### Notifications (`/api/notifications`)
- `GET /api/notifications` — List notifications and `unreadCount` for current user.
- `PATCH /api/notifications/:id/read` — Mark a notification as read.
- `PATCH /api/notifications/read-all` — Mark all notifications as read.

---

## 8. Testing

### Backend Integration Tests
```bash
cd backend
npm run typecheck
npm test
```
The test suite uses **Vitest**, **Supertest**, and **MongoDB Memory Server** (or `TEST_MONGODB_URI` if specified) to verify:
- Database models, indexes, and validation rules
- User registration, duplicate email prevention, bcrypt hashing, login, and password change
- JWT authentication and role-based access control (`ADMIN`, `MANAGER`, `EMPLOYEE`)
- Task CRUD, filtering, searching, priority sorting, pagination, overdue tracking, and assignment permissions
- Dashboard aggregations, comments, and notification workflows

### Frontend Verification
```bash
cd frontend
npm run build
npm run lint
```
