# TaskFlow — Complete Frontend Overview


---

## 1. Technology Stack

| Technology | Version | What it does in this project |
|---|---|---|
| React | 19 | Builds the entire UI as components |
| TypeScript | 7 | Adds types to catch bugs before runtime |
| Vite | 8 | Dev server and build tool |
| Tailwind CSS | 4 | Utility classes for all styling |
| React Router DOM | 7 | Client-side navigation between pages |
| Axios | 1.2 | HTTP client for API calls to the backend |
| React Hook Form | 7 | Form state and validation without re-renders |
| React Hot Toast | 2 | Success/error notification popups |
| Recharts | 3 | Bar chart and pie chart on the Dashboard |
| Lucide React | 1.9 | All icons throughout the app |

---

## 2. Project Structure — Every File Explained

```
frontend/src/
│
├── types/
│   └── task.ts
│       Defines TypeScript interfaces. Every file imports from here.
│       Contains: Task, TaskFormData, Priority, Status, TaskStats, WeeklyData
│
├── services/
│   ├── api.ts
│   │   Axios instance. One shared HTTP client with base URL,
│   │   auth headers and error handling configured once.
│   │
│   ├── mockTaskService.ts
│   │   Fake backend. Returns real Promises with fake data.
│   │   Used now so frontend works without a real backend.
│   │
│   └── taskService.ts
│       Real API calls. Same function names as mock.
│       Swap the import in TaskContext to go live.
│
├── context/
│   ├── TaskContext.tsx
│   │   Shared task state for the whole app. One fetch,
│   │   one array. All pages read from the same source.
│   │
│   └── TimerContext.tsx
│       Shared Pomodoro timer state. Keeps counting
│       even when you navigate away from the timer page.
│
├── hooks/
│   └── useTasks.ts
│       One-line re-export of useTaskContext.
│       Keeps all page imports working without change.
│
├── utils/
│   └── index.ts
│       Pure helper functions: formatDate, isOverdue,
│       calcStats, buildWeeklyData, colour maps.
│
├── components/
│   ├── layout/
│   │   ├── AppShell.tsx
│   │   │   The frame. Sidebar + main content area + mobile topbar.
│   │   └── Sidebar.tsx
│   │       Navigation links, logo, user profile, live timer widget.
│   │
│   ├── common/
│   │   ├── Badge.tsx
│   │   │   Reusable coloured label for status and priority.
│   │   ├── Feedback.tsx
│   │   │   LoadingSpinner, EmptyState, ErrorBanner, ConfirmDialog.
│   │   └── Modal.tsx
│   │       Generic overlay modal. Closes on Escape or backdrop click.
│   │
│   ├── dashboard/
│   │   ├── StatCard.tsx
│   │   │   One stat card (Total, Completed, Overdue etc).
│   │   └── DashboardCharts.tsx
│   │       Weekly bar chart and status pie chart using Recharts.
│   │
│   └── tasks/
│       └── TaskForm.tsx
│           Create and edit form using React Hook Form with validation.
│
├── pages/
│   ├── Dashboard.tsx
│   │   Stats, charts, recent tasks, upcoming deadlines.
│   ├── MyTasks.tsx
│   │   Full task list with search, filter, sort, CRUD.
│   ├── KanbanBoard.tsx
│   │   Three-column board with drag and drop.
│   ├── Calendar.tsx
│   │   Monthly calendar with tasks shown on due dates.
│   ├── FocusTimer.tsx
│   │   Pomodoro timer with SVG ring and task selector.
│   └── Settings.tsx
│       Profile form and theme preferences.
│
├── App.tsx
│   Router setup and all Context providers.
├── main.tsx
│   Entry point. Mounts React into index.html.
└── index.css
    Tailwind import and base body styles.
```

---

## 3. Pages — What Each Page Does

### Dashboard
- Shows 5 stat cards: Total, Completed, In Progress, To Do, Overdue
- Weekly bar chart showing tasks created vs completed over last 7 days
- Status pie chart showing distribution across all statuses
- Recent tasks list sorted by creation date
- Upcoming deadlines list sorted by due date
- All numbers are calculated from real task data, nothing is hardcoded

### My Tasks
- Full list of all tasks in a table layout
- Search bar that searches title, description and assignee
- Filter by status (To Do, In Progress, Completed)
- Filter by priority (Low, Medium, High, Urgent)
- Sort by due date, priority, created date or title
- Create new task via modal form
- Edit any task via modal form
- Delete task with a styled confirmation dialog
- Overdue tasks highlighted in red

### Task Board (Kanban)
- Three columns: To Do, In Progress, Completed
- Each column has its own + button that pre-sets the status in the form
- Cards show title, description, priority badge, due date, assignee avatar
- Drag and drop cards between columns to update status
- Overdue cards highlighted in red

### Calendar
- Full monthly calendar grid
- Previous and next month navigation
- Today's date highlighted with indigo circle
- Tasks appear on their due date inside the calendar cell
- Click any day to see full task details below the calendar
- Overdue tasks shown in red inside cells

### Focus Timer
- Pomodoro technique: 25 minutes work, 5 minutes break
- SVG animated ring that shrinks as time passes
- Start, Pause and Reset controls
- Mode switcher between Focus and Break
- Session counter tracks completed work sessions
- Task selector to pick which task you are focusing on
- Toast notification when a session completes
- Mini live widget in the sidebar shows countdown while timer runs

### Settings
- Profile form with name, email and company fields
- Avatar initial updates based on name
- Theme toggle (dark mode ready for backend implementation)
- API base URL display for debugging

---

## 4. React Concepts Used

### useState
Stores values that change over time. When it changes React re-renders the component.
Used for: search text, filter selections, modal open/close, timer seconds, selected task.

### useEffect
Runs code after a render. Used for: fetching tasks when the app loads, running the timer
interval every second, closing modal on Escape key press.

### useContext and createContext
Shares data across the whole app without passing props through every component layer.
Used for: TaskContext shares the task list. TimerContext shares the timer state.
Without Context you would have to pass tasks as props through AppShell to every page
to every component — called prop drilling.

### useMemo
Calculates a value and caches it. Only recalculates when its dependencies change.
Used for: filtered task list in MyTasks, dashboard stats, chart data, calendar grid.
Prevents expensive recalculations on every single render.

### useCallback
Caches a function so it does not get recreated on every render.
Used for: createTask, updateTask, deleteTask, timer start, pause, reset.
Important when passing functions to child components to prevent unnecessary re-renders.

### useRef
Stores a value that does NOT cause a re-render when changed.
Used for: the setInterval ID in TimerContext. We need to store it to clear it later
but the UI does not need to know about it.

### Custom Hooks
A function starting with "use" that calls other hooks inside it.
useTasks is a custom hook that gives any component access to the task context.
Keeps page components clean and focused on UI only.

### React Router
- BrowserRouter wraps the entire app and enables URL navigation
- Routes defines all available paths
- Route maps a URL path to a page component
- NavLink is a link that knows if its route is currently active, used in Sidebar
- Outlet renders the current page inside AppShell without repeating the layout

---

## 5. How the Frontend Connects to the Backend

Right now the app uses mockTaskService which simulates the backend with fake data and
artificial delays so the UI is fully testable without a real server.

Full data flow:

```
Page component
  calls useTasks()
    reads from TaskContext
      TaskContext calls mockTaskService (currently)
      TaskContext will call taskService via Axios (when backend ready)
        Axios sends HTTP request to VITE_API_BASE_URL
          Backend responds with JSON
            TaskContext updates the tasks array
              All pages re-render with new data automatically
```

### To switch to the real backend — one line change only

In TaskContext.tsx change:
```ts
import { mockTaskService as service } from '../services/mockTaskService';
```
to:
```ts
import { taskService as service } from '../services/taskService';
```

Nothing else changes anywhere in the project.

---

## 6. API Endpoints Prepared

These are ready in taskService.ts. Confirm exact paths with backend teammate before switching.

| Method | Endpoint | What it does |
|---|---|---|
| GET | /api/tasks | Load all tasks |
| GET | /api/tasks/:id | Load one task |
| POST | /api/tasks | Create a task |
| PUT | /api/tasks/:id | Update a task |
| DELETE | /api/tasks/:id | Delete a task |
| PATCH | /api/tasks/:id/status | Update status only for Kanban drag |

### Axios Configuration
- Base URL comes from VITE_API_BASE_URL in the .env file
- Request interceptor automatically attaches JWT token from localStorage
- Response interceptor normalises all error messages into one format
- Timeout set to 10 seconds

---

## 7. TypeScript Usage

### Interfaces
Define the exact shape of objects. If you pass the wrong field the compiler shows an
error before the code runs.

```
Task interface contains:
  id         : string
  title      : string
  description: string
  priority   : low | medium | high | urgent
  status     : todo | in_progress | completed
  assignee   : string
  startDate  : string
  dueDate    : string
  createdAt  : string
```

### Type aliases
Priority and Status use union types instead of enums for better JSON compatibility.

### Omit utility type
TaskFormData = Omit Task id and createdAt.
The form does not include id or createdAt because those are generated by the backend.

### Generic types
ApiResponse uses a generic T so it can wrap any data type:
ApiResponse of Task, ApiResponse of Task array.

---

## 8. Form Validation Rules

Implemented in TaskForm.tsx using React Hook Form.

| Field | Rule |
|---|---|
| Title | Required, minimum 3 characters |
| Due Date | Required, must not be before start date |
| Priority | Required, defaults to Medium |
| Status | Required, defaults to To Do |
| Description | Optional |
| Assignee | Optional |
| Start Date | Optional, defaults to today |

- Errors appear inline below each field in red text
- Form shows a loading state while submitting
- Success and failure toasts appear in the top right corner

---

## 9. Pomodoro Timer — Technical Details

### How the SVG ring works
The ring is drawn using an SVG circle element.
Two properties control the animation:
- strokeDasharray = total circumference = 2 x PI x radius = 552.9
- strokeDashoffset = how much of the border to hide

As time passes:
- progress = secondsLeft divided by totalDuration
- dashOffset = circumference x (1 minus progress)

When progress is 1.0 (full time remaining) dashOffset is 0, full ring is visible.
When progress is 0.0 (time is up) dashOffset equals circumference, ring is invisible.
CSS transition: stroke-dashoffset 1s linear makes it animate smoothly.

### Why useRef for the interval
setInterval returns an ID number. We store it to call clearInterval later.
If stored in useState, updating it would trigger a re-render every second unnecessarily.
useRef stores it silently with no re-render side effect.

### Auto mode switching
When the countdown reaches zero the timer automatically:
1. Clears the interval
2. Increments the session counter if it was a work session
3. Switches to the opposite mode
4. Resets secondsLeft to the new mode duration
5. Fires a toast notification

---

## 10. Design System

### Colour Palette
- Primary  : Indigo 600 (#6366f1) — buttons, active states, highlights
- Success  : Emerald 500 (#10b981) — completed status
- Warning  : Orange 500 (#f97316) — high priority
- Danger   : Red 500 (#ef4444) — urgent priority, overdue, delete
- Neutral  : Slate scale — backgrounds, text, borders

### Priority Colours
- Low    : Slate background, slate text
- Medium : Blue background, blue text
- High   : Orange background, orange text
- Urgent : Red background, red text

### Status Colours
- To Do       : Slate background, slate text
- In Progress : Indigo background, indigo text
- Completed   : Emerald background, emerald text

### Spacing and Shape
- Border radius : rounded-xl (12px) cards, rounded-2xl (16px) panels, rounded-full badges
- Shadows       : shadow-sm on cards, shadow-2xl on modals
- Padding       : p-5 or p-6 on all page containers

---

## 11. Responsive Design

### Desktop (1024px and above)
- Full sidebar always visible
- Dashboard shows 5 stat cards in one row
- Charts in a 2 plus 1 grid layout
- Task table shows all columns

### Tablet (768px to 1024px)
- Sidebar collapses, hamburger menu appears
- Dashboard cards in 2 column grid
- Charts stack vertically

### Mobile (below 768px)
- Sidebar hidden, slides in from left when menu button tapped
- Single column layout on all pages
- Task table collapses to card-style rows
- Kanban columns scroll horizontally

---

## 12. What to Study Before Manager Review

### Must Know — You Will Definitely Be Asked

**1. What is a React component?**
A function that returns JSX. Takes props as input, returns UI as output.
Every file in the pages and components folders is a component.

**2. What is the difference between props and state?**
Props come from the parent component and are read only.
State lives inside the component and can change.
When state changes React re-renders the component.

**3. Why did you use Context instead of passing props?**
To avoid prop drilling. Without Context you would have to pass tasks as props from
App to AppShell to every page to every child component.
Context makes tasks available anywhere with one line.

**4. What is the difference between useMemo and useEffect?**
useEffect runs side effects like fetching data or setting up a timer after render.
useMemo calculates and caches a derived value like filtered tasks or stats and only
recalculates when dependencies change.

**5. Why is mockTaskService separate from taskService?**
So the frontend works without a backend. Both have identical function signatures.
Swap one import in TaskContext to switch from mock to real.
This is called the Dependency Inversion principle.

**6. What does the Axios interceptor do?**
The request interceptor automatically attaches the JWT token to every outgoing request.
The response interceptor catches all errors and normalises the message format so every
component gets errors in the same shape.

**7. Why React Hook Form instead of useState for forms?**
useState re-renders the component on every keystroke.
React Hook Form uses uncontrolled inputs and only re-renders when validation state changes.
It also provides built-in validation rules and error messages with less code.

**8. What is a TypeScript interface?**
It defines the exact shape of an object. If you pass a field with the wrong type or
forget a required field the TypeScript compiler shows an error before the code runs.
This prevents entire categories of runtime bugs.

### Good to Know — Shows Depth

**9. What is useRef and why not useState for the timer interval?**
useRef stores a value without triggering re-renders. The interval ID just needs to be
stored to clear it later. The UI does not need to know about it so useState would cause
unnecessary re-renders every time the ID changed.

**10. How does the SVG ring animation work?**
strokeDashoffset controls how much of the circle border is hidden. As secondsLeft
decreases the offset increases making the visible arc shrink. A CSS transition makes
it animate smoothly between each second.

**11. What is the Adapter pattern used in useTasks.ts?**
useTasks re-exports useTaskContext under the original name. All six pages kept their
original import statement. The implementation changed from local state to shared Context
without touching any page file. The interface stayed the same, the implementation
changed underneath.

**12. What is an environment variable and why use it?**
VITE_API_BASE_URL in the .env file keeps the backend server address out of the source
code. Change it once to point to the production server without modifying any TypeScript
file. Never commit the .env file to Git.

---

## 13. What Is Not Done Yet — Be Honest With Your Manager

- Authentication: No login or register pages. Needs backend JWT implementation first.
- Real user profile: Name in sidebar is hardcoded. Needs GET /api/users/me from backend.
- Data persistence: All data resets on page refresh because mock data lives in memory.
- Dark mode: Toggle exists in Settings but full implementation needs backend preference storage.
- Backend integration: One import swap away once teammate's API is ready.
- Unit tests: No test files written yet.

---

## 14. One-Line Summary for Your Manager

> I built a full React and TypeScript frontend with six pages, shared state via Context,
> a mock service layer that mirrors the real API contract, and a Pomodoro focus timer —
> all ready to connect to the backend with a single import change.

---

## 15. Commands to Run the Project

```bash
cd frontend
npm install
npm run dev
```

Open browser at: http://localhost:5173

```bash
npm run build       # production build
npx tsc --noEmit    # type check only
```

---

*Prepared for Shnoor LLC internship project review*
*Frontend Developer: Anil K.*
