import { Link } from "react-router-dom";
import { Check, ChevronRight, Circle, CircleAlert, Clock, ListChecks, Plus } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export type DashboardTask = {
  id: string;
  title: string;
  status: string;
  priority: string;
  dueDate: string;
};

type Props = {
  userName: string;
  companyName?: string;
  stats: { total: number; completed: number; inProgress: number; todo: number; overdue: number };
  weekly: { day: string; completed: number; created: number }[];
  weekLabel?: string;
  recentTasks: DashboardTask[];
  onNewTask: () => void;
  tasksPath?: string; // route of your My Tasks page
};

const COLORS = { primary: "#6847db", mid: "#9b82ea", light: "#d9cff7", created: "#cbbff5" };

const norm = (v: string) => v.toLowerCase().replace(/[\s_-]/g, "");

const STATUS_TAG: Record<string, { label: string; cls: string }> = {
  todo: { label: "To Do", cls: "bg-page text-muted" },
  inprogress: { label: "In Progress", cls: "bg-primary-soft text-primary" },
  completed: { label: "Completed", cls: "bg-emerald-50 text-emerald-700" },
};

const PRIORITY_TAG: Record<string, string> = {
  high: "bg-rose-50 text-rose-700",
  medium: "bg-amber-50 text-amber-700",
  low: "bg-emerald-50 text-emerald-700",
};

function Tag({ text, cls }: { text: string; cls: string }) {
  return <span className={`inline-flex rounded-md px-2.5 py-1 text-xs font-semibold ${cls}`}>{text}</span>;
}

function StatCard({ label, value, icon: Icon }: { label: string; value: number; icon: LucideIcon }) {
  return (
    <div className="rounded-2xl border border-line bg-white p-5">
      <div className="flex items-center justify-between">
        <span className="text-[15px] text-muted">{label}</span>
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-soft text-primary">
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <p className="mt-4 text-4xl font-bold text-ink">{value}</p>
    </div>
  );
}

const formatDate = (d: string) =>
  new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

export default function DashboardView({
  userName, companyName = "Shnoor LLC", stats, weekly, weekLabel, recentTasks, onNewTask, tasksPath = "/tasks",
}: Props) {
  const donut = [
    { name: "Completed", value: stats.completed, color: COLORS.primary },
    { name: "In Progress", value: stats.inProgress, color: COLORS.mid },
    { name: "To Do", value: stats.todo, color: COLORS.light },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[32px] font-bold leading-tight text-ink">Dashboard</h1>
          <p className="mt-1 text-[15px] text-muted">
            Welcome back, {userName}. Here's what's happening at {companyName}.
          </p>
        </div>
        <button
          type="button"
          onClick={onNewTask}
          className="flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-[15px] font-semibold text-white transition hover:bg-primary-dark"
        >
          <Plus className="h-4 w-4" /> New task
        </button>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
        <StatCard label="Total Tasks" value={stats.total} icon={ListChecks} />
        <StatCard label="Completed" value={stats.completed} icon={Check} />
        <StatCard label="In Progress" value={stats.inProgress} icon={Clock} />
        <StatCard label="To Do" value={stats.todo} icon={Circle} />
        <StatCard label="Overdue" value={stats.overdue} icon={CircleAlert} />
      </div>

      {/* Charts */}
      <div className="grid gap-6 xl:grid-cols-[2fr_1fr]">
        <div className="rounded-2xl border border-line bg-white p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold text-ink">Weekly Activity</h2>
              {weekLabel && <p className="text-sm text-muted">{weekLabel}</p>}
            </div>
            <div className="flex items-center gap-5 text-sm text-muted">
              <span className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: COLORS.primary }} /> Completed
              </span>
              <span className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: COLORS.created }} /> Created
              </span>
            </div>
          </div>
          <div className="mt-4 h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weekly} barGap={4} barCategoryGap="30%">
                <CartesianGrid vertical={false} stroke="#e4e4ee" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: "#5f5b73", fontSize: 13 }} />
                <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: "#5f5b73", fontSize: 13 }} width={28} />
                <Tooltip cursor={{ fill: "#f4f2fc" }} />
                <Bar dataKey="completed" name="Completed" fill={COLORS.primary} radius={[4, 4, 0, 0]} />
                <Bar dataKey="created" name="Created" fill={COLORS.created} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-white p-6">
          <h2 className="text-xl font-semibold text-ink">Status Distribution</h2>
          <p className="text-sm text-muted">Breakdown of all workspace tasks</p>
          <div className="mt-4 flex flex-wrap items-center gap-6">
            <div className="relative h-44 w-44 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={donut} dataKey="value" innerRadius={58} outerRadius={86} stroke="none" startAngle={90} endAngle={-270}>
                    {donut.map((d) => (
                      <Cell key={d.name} fill={d.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-bold text-ink">{stats.total}</span>
                <span className="text-sm text-muted">Total Tasks</span>
              </div>
            </div>
            <ul className="min-w-[140px] flex-1 space-y-3">
              {donut.map((d) => (
                <li key={d.name} className="flex items-center justify-between text-[15px] text-muted">
                  <span className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: d.color }} /> {d.name}
                  </span>
                  <span className="font-medium text-ink">{d.value}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Recent tasks */}
      <div className="overflow-hidden rounded-2xl border border-line bg-white">
        <div className="flex items-center justify-between px-6 py-5">
          <h2 className="text-xl font-semibold text-ink">Recent Tasks</h2>
          <Link to={tasksPath} className="flex items-center gap-1 text-[15px] font-semibold text-primary hover:underline">
            View all tasks <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-[15px]">
            <thead>
              <tr className="bg-page text-sm font-semibold text-muted">
                <th className="px-6 py-3">Task</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Priority</th>
                <th className="px-6 py-3">Due date</th>
              </tr>
            </thead>
            <tbody>
              {recentTasks.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-muted">No tasks yet.</td>
                </tr>
              )}
              {recentTasks.map((t) => {
                const s = STATUS_TAG[norm(t.status)];
                const p = norm(t.priority);
                return (
                  <tr key={t.id} className="border-t border-line">
                    <td className="px-6 py-4 font-medium text-ink">{t.title}</td>
                    <td className="px-4 py-4">
                      <Tag text={s ? s.label : t.status} cls={s ? s.cls : "bg-page text-muted"} />
                    </td>
                    <td className="px-4 py-4">
                      <Tag
                        text={t.priority.charAt(0).toUpperCase() + t.priority.slice(1).toLowerCase()}
                        cls={PRIORITY_TAG[p] ?? "bg-page text-muted"}
                      />
                    </td>
                    <td className="px-6 py-4 text-muted">{formatDate(t.dueDate)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}