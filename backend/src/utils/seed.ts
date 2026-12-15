import { connectDatabase, disconnectDatabase } from '../config/database';
import { Comment } from '../models/Comment';
import { Notification } from '../models/Notification';
import { Task } from '../models/Task';
import { User } from '../models/User';
import { parseDateInput, toDateOnlyString } from './dateUtils';

function offsetDate(days: number): Date {
  const dt = new Date();
  dt.setDate(dt.getDate() + days);
  return parseDateInput(toDateOnlyString(dt));
}

async function seed() {
  await connectDatabase();

  const existingUsers = await User.countDocuments();
  if (existingUsers > 0) {
    console.info('[SEED] Database already has users. Skipping seed.');
    await disconnectDatabase();
    return;
  }

  const admin = await User.create({
    fullName: 'Anil K.',
    email: 'anil@shnoor.com',
    password: 'Password123!',
    role: 'ADMIN',
    company: 'Shnoor LLC',
    jobTitle: 'Engineering Lead',
    department: 'Product Engineering',
  });

  const manager = await User.create({
    fullName: 'Priya Sharma',
    email: 'priya@shnoor.com',
    password: 'Password123!',
    role: 'MANAGER',
    company: 'Shnoor LLC',
    jobTitle: 'Project Manager',
    department: 'Delivery',
  });

  const employee = await User.create({
    fullName: 'Rahul Verma',
    email: 'rahul@shnoor.com',
    password: 'Password123!',
    role: 'EMPLOYEE',
    company: 'Shnoor LLC',
    jobTitle: 'Software Intern',
    department: 'Product Engineering',
  });

  const seededTasks = await Task.create([
    {
      title: 'Design system setup',
      description: 'Configure Tailwind tokens, typography scale and colour palette.',
      priority: 'high',
      status: 'completed',
      assignedTo: admin._id,
      assignee: admin.fullName,
      createdBy: admin._id,
      startDate: offsetDate(-10),
      dueDate: offsetDate(-3),
      completionDate: new Date(),
    },
    {
      title: 'Build authentication flow',
      description: 'Login, register and JWT authentication handling.',
      priority: 'urgent',
      status: 'in_progress',
      assignedTo: employee._id,
      assignee: employee.fullName,
      createdBy: manager._id,
      startDate: offsetDate(-5),
      dueDate: offsetDate(2),
    },
    {
      title: 'Dashboard analytics',
      description: 'Implement Recharts bar and pie charts for task statistics.',
      priority: 'medium',
      status: 'in_progress',
      assignedTo: admin._id,
      assignee: admin.fullName,
      createdBy: manager._id,
      startDate: offsetDate(-2),
      dueDate: offsetDate(5),
    },
    {
      title: 'API integration layer',
      description: 'Connect Axios instance, interceptors and error handling.',
      priority: 'high',
      status: 'todo',
      assignedTo: employee._id,
      assignee: employee.fullName,
      createdBy: admin._id,
      startDate: offsetDate(0),
      dueDate: offsetDate(7),
    },
    {
      title: 'Overdue security audit',
      description: 'Review CORS, rate limiting, and JWT validation rules.',
      priority: 'urgent',
      status: 'todo',
      assignedTo: admin._id,
      assignee: admin.fullName,
      createdBy: manager._id,
      startDate: offsetDate(-14),
      dueDate: offsetDate(-2),
    },
  ]);

  await Comment.create({
    task: seededTasks[1]._id,
    user: manager._id,
    content: 'Please ensure invalid credentials return 401 without leaking details.',
  });

  await Notification.create({
    user: employee._id,
    message: `${manager.fullName} assigned you to "Build authentication flow"`,
    type: 'TASK_ASSIGNED',
    relatedTask: seededTasks[1]._id,
  });

  console.info('[SEED] Seeded 3 users, 5 tasks, 1 comment, and 1 notification.');
  await disconnectDatabase();
}

seed().catch((err) => {
  console.error('[SEED ERROR]', err);
  process.exit(1);
});
