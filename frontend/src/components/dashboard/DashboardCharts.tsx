/**
 * DashboardCharts.tsx
 *
 * LEARNING NOTE – Recharts:
 * Recharts is a React charting library built on SVG. Each chart is a
 * composition of components: <BarChart> wraps <Bar>, <XAxis>, <Tooltip> etc.
 * `ResponsiveContainer` makes the chart fill its parent's width automatically.
 */

import {
  Bar,
  BarChart,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { Task, WeeklyData } from '../../types/task';

interface Props {
  weeklyData: WeeklyData[];
  tasks: Task[];
}

const STATUS_PIE_COLORS  = ['#6366f1', '#f59e0b', '#10b981'];
const PRIORITY_PIE_COLORS = ['#94a3b8', '#3b82f6', '#f97316', '#ef4444'];

export default function DashboardCharts({ weeklyData, tasks }: Props) {
  const statusData = [
    { name: 'In Progress', value: tasks.filter((t) => t.status === 'in_progress').length },
    { name: 'To Do',       value: tasks.filter((t) => t.status === 'todo').length },
    { name: 'Completed',   value: tasks.filter((t) => t.status === 'completed').length },
  ].filter((d) => d.value > 0);

  const priorityData = [
    { name: 'Low',    value: tasks.filter((t) => t.priority === 'low').length },
    { name: 'Medium', value: tasks.filter((t) => t.priority === 'medium').length },
    { name: 'High',   value: tasks.filter((t) => t.priority === 'high').length },
    { name: 'Urgent', value: tasks.filter((t) => t.priority === 'urgent').length },
  ].filter((d) => d.value > 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {/* Weekly bar chart – spans 2 columns */}
      <div className="lg:col-span-2 bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
        <h3 className="text-sm font-semibold text-slate-700 mb-4">Weekly Activity</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={weeklyData} barGap={4}>
            <XAxis dataKey="day" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} allowDecimals={false} />
            <Tooltip
              contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
            />
            <Legend iconType="circle" iconSize={8} />
            <Bar dataKey="created"   name="Created"   fill="#c7d2fe" radius={[4, 4, 0, 0]} />
            <Bar dataKey="completed" name="Completed" fill="#6366f1" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Status pie */}
      <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
        <h3 className="text-sm font-semibold text-slate-700 mb-4">Status Distribution</h3>
        <ResponsiveContainer width="100%" height={200}>
          <PieChart>
            <Pie data={statusData} dataKey="value" cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={3}>
              {statusData.map((_, i) => (
                <Cell key={i} fill={STATUS_PIE_COLORS[i % STATUS_PIE_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip contentStyle={{ borderRadius: 8, border: 'none' }} />
            <Legend iconType="circle" iconSize={8} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
