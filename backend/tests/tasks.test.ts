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

describe('Task CRUD, Filtering, Pagination & RBAC API', () => {
  beforeAll(async () => {
    await setupTestDatabase();
  });

  beforeEach(async () => {
    await clearTestDatabase();
  });

  afterAll(async () => {
    await teardownTestDatabase();
  });

  async function createTestUsers() {
    await User.create({
      fullName: 'Manager User',
      email: 'manager@shnoor.com',
      password: 'Password123!',
      role: 'MANAGER',
      company: 'Shnoor LLC',
    });
    const managerLogin = await request(app).post('/api/auth/login').send({
      email: 'manager@shnoor.com',
      password: 'Password123!',
    });

    const emp1Reg = await request(app).post('/api/auth/register').send({
      fullName: 'Emp One',
      email: 'emp1@shnoor.com',
      password: 'Password123!',
    });

    const emp2Reg = await request(app).post('/api/auth/register').send({
      fullName: 'Emp Two',
      email: 'emp2@shnoor.com',
      password: 'Password123!',
    });

    return {
      managerToken: managerLogin.body.data.token as string,
      emp1Token: emp1Reg.body.data.token as string,
      emp1Id: emp1Reg.body.data.user.id as string,
      emp2Token: emp2Reg.body.data.token as string,
      emp2Id: emp2Reg.body.data.user.id as string,
    };
  }

  it('creates, updates, filters, sorts, paginates, and deletes tasks', async () => {
    const { managerToken, emp1Id } = await createTestUsers();

    // Invalid date range rejected
    const invalidRes = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${managerToken}`)
      .send({
        title: 'Bad Dates Task',
        startDate: dateOffset(5),
        dueDate: dateOffset(1),
      });
    expect(invalidRes.status).toBe(400);

    // Create 3 tasks
    const t1 = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${managerToken}`)
      .send({
        title: 'Alpha Low Priority',
        description: 'First task',
        priority: 'low',
        status: 'todo',
        assignedTo: emp1Id,
        startDate: dateOffset(0),
        dueDate: dateOffset(5),
      });
    expect(t1.status).toBe(201);
    expect(t1.body.data.assignee).toBe('Emp One');

    const t2 = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${managerToken}`)
      .send({
        title: 'Beta Urgent Task',
        description: 'Critical work',
        priority: 'urgent',
        status: 'in_progress',
        startDate: dateOffset(-5),
        dueDate: dateOffset(-1),
      });
    expect(t2.status).toBe(201);

    await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${managerToken}`)
      .send({
        title: 'Gamma Completed',
        priority: 'medium',
        status: 'completed',
        startDate: dateOffset(-3),
        dueDate: dateOffset(2),
      });

    // Sort by priority desc + pagination
    const listRes = await request(app)
      .get('/api/tasks?sortBy=priority&sortOrder=desc&page=1&limit=2')
      .set('Authorization', `Bearer ${managerToken}`);
    expect(listRes.status).toBe(200);
    expect(listRes.body.data).toHaveLength(2);
    expect(listRes.body.data[0].priority).toBe('urgent');
    expect(listRes.body.meta.total).toBe(3);
    expect(listRes.body.meta.totalPages).toBe(2);

    // Scope overdue
    const overdueRes = await request(app)
      .get('/api/tasks?scope=overdue')
      .set('Authorization', `Bearer ${managerToken}`);
    expect(overdueRes.status).toBe(200);
    expect(overdueRes.body.data).toHaveLength(1);
    expect(overdueRes.body.data[0].title).toBe('Beta Urgent Task');

    // Update status sets completionDate
    const statusRes = await request(app)
      .patch(`/api/tasks/${t2.body.data.id}/status`)
      .set('Authorization', `Bearer ${managerToken}`)
      .send({ status: 'completed' });
    expect(statusRes.status).toBe(200);
    expect(statusRes.body.data.status).toBe('completed');
    expect(statusRes.body.data.completionDate).not.toBeNull();

    // Delete task
    const delRes = await request(app)
      .delete(`/api/tasks/${t1.body.data.id}`)
      .set('Authorization', `Bearer ${managerToken}`);
    expect(delRes.status).toBe(200);
  });

  it('prevents unauthorized employees from accessing or deleting other users tasks', async () => {
    const { emp1Token, emp2Token, emp2Id } = await createTestUsers();

    const privateTask = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${emp1Token}`)
      .send({
        title: 'Emp1 Private Task',
        priority: 'medium',
        status: 'todo',
        startDate: dateOffset(0),
        dueDate: dateOffset(3),
      });
    expect(privateTask.status).toBe(201);
    const taskId = privateTask.body.data.id as string;

    // Emp2 cannot see Emp1's private task
    const forbiddenGet = await request(app)
      .get(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${emp2Token}`);
    expect(forbiddenGet.status).toBe(403);

    // Assign task to Emp2
    const assignRes = await request(app)
      .patch(`/api/tasks/${taskId}/assign`)
      .set('Authorization', `Bearer ${emp1Token}`)
      .send({ assignedTo: emp2Id });
    expect(assignRes.status).toBe(200);

    // Now Emp2 can view and update status, but still cannot delete since Emp1 created it
    const allowedGet = await request(app)
      .get(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${emp2Token}`);
    expect(allowedGet.status).toBe(200);

    const forbiddenDelete = await request(app)
      .delete(`/api/tasks/${taskId}`)
      .set('Authorization', `Bearer ${emp2Token}`);
    expect(forbiddenDelete.status).toBe(403);
  });
});
