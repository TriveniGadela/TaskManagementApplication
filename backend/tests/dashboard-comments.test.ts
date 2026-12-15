import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { User } from '../src/models/User';
import { clearTestDatabase, setupTestDatabase, teardownTestDatabase } from './setup';

const app = createApp();

function dateOffset(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

describe('Dashboard Analytics, Comments & Notifications API', () => {
  beforeAll(async () => {
    await setupTestDatabase();
  });

  beforeEach(async () => {
    await clearTestDatabase();
  });

  afterAll(async () => {
    await teardownTestDatabase();
  });

  it('computes dashboard stats and manages task comments & notifications', async () => {
    await User.create({
      fullName: 'Lead Manager',
      email: 'lead@shnoor.com',
      password: 'Password123!',
      role: 'MANAGER',
      company: 'Shnoor LLC',
    });
    const managerLogin = await request(app).post('/api/auth/login').send({
      email: 'lead@shnoor.com',
      password: 'Password123!',
    });
    const managerToken = managerLogin.body.data.token as string;

    const empReg = await request(app).post('/api/auth/register').send({
      fullName: 'Dev Intern',
      email: 'intern@shnoor.com',
      password: 'Password123!',
    });
    const empToken = empReg.body.data.token as string;
    const empId = empReg.body.data.user.id as string;

    // Manager creates task assigned to intern -> triggers notification for intern
    const taskRes = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${managerToken}`)
      .send({
        title: 'Integrate MongoDB Atlas',
        priority: 'high',
        status: 'in_progress',
        assignedTo: empId,
        startDate: dateOffset(-1),
        dueDate: dateOffset(3),
      });
    expect(taskRes.status).toBe(201);
    const taskId = taskRes.body.data.id as string;

    // Overdue task
    await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${managerToken}`)
      .send({
        title: 'Missed Deadline Task',
        priority: 'urgent',
        status: 'todo',
        startDate: dateOffset(-10),
        dueDate: dateOffset(-2),
      });

    // Intern checks notifications
    const notifList = await request(app)
      .get('/api/notifications')
      .set('Authorization', `Bearer ${empToken}`);
    expect(notifList.status).toBe(200);
    expect(notifList.body.data.unreadCount).toBe(1);
    const notifId = notifList.body.data.notifications[0].id as string;

    const markRead = await request(app)
      .patch(`/api/notifications/${notifId}/read`)
      .set('Authorization', `Bearer ${empToken}`);
    expect(markRead.status).toBe(200);
    expect(markRead.body.data.isRead).toBe(true);

    // Intern comments on assigned task -> triggers notification for manager
    const commentRes = await request(app)
      .post(`/api/tasks/${taskId}/comments`)
      .set('Authorization', `Bearer ${empToken}`)
      .send({ content: 'Connected Mongoose and verified indexes.' });
    expect(commentRes.status).toBe(201);
    expect(commentRes.body.data.content).toBe('Connected Mongoose and verified indexes.');

    const commentsGet = await request(app)
      .get(`/api/tasks/${taskId}/comments`)
      .set('Authorization', `Bearer ${managerToken}`);
    expect(commentsGet.status).toBe(200);
    expect(commentsGet.body.data).toHaveLength(1);

    // Dashboard stats
    const dashRes = await request(app)
      .get('/api/dashboard/stats')
      .set('Authorization', `Bearer ${managerToken}`);
    expect(dashRes.status).toBe(200);
    expect(dashRes.body.data.stats.total).toBe(2);
    expect(dashRes.body.data.stats.inProgress).toBe(1);
    expect(dashRes.body.data.stats.pending).toBe(1);
    expect(dashRes.body.data.stats.overdue).toBe(1);
    expect(dashRes.body.data.priorityDistribution.high).toBe(1);
    expect(dashRes.body.data.priorityDistribution.urgent).toBe(1);
    expect(dashRes.body.data.weeklyActivity).toHaveLength(7);
    expect(dashRes.body.data.recentActivities.length).toBeGreaterThan(0);
  });
});
