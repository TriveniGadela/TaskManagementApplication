import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { User } from '../src/models/User';
import { clearTestDatabase, setupTestDatabase, teardownTestDatabase } from './setup';

const app = createApp();

describe('Authentication & User Authorization API', () => {
  beforeAll(async () => {
    await setupTestDatabase();
  });

  beforeEach(async () => {
    await clearTestDatabase();
  });

  afterAll(async () => {
    await teardownTestDatabase();
  });

  it('registers a new user, hashes password, and rejects duplicate emails', async () => {
    const res = await request(app).post('/api/auth/register').send({
      fullName: 'Anil Kumar',
      email: 'anil@shnoor.com',
      password: 'Password123!',
      company: 'Shnoor LLC',
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeTypeOf('string');
    expect(res.body.data.user.email).toBe('anil@shnoor.com');
    expect(res.body.data.user.role).toBe('EMPLOYEE');
    expect(res.body.data.user.password).toBeUndefined();

    const dbUser = await User.findOne({ email: 'anil@shnoor.com' }).select('+password');
    expect(dbUser?.password).not.toBe('Password123!');

    const dup = await request(app).post('/api/auth/register').send({
      fullName: 'Another Anil',
      email: 'anil@shnoor.com',
      password: 'Password123!',
    });
    expect(dup.status).toBe(409);
  });

  it('rejects invalid registration input with 400', async () => {
    const res = await request(app).post('/api/auth/register').send({
      fullName: 'A',
      email: 'not-an-email',
      password: '123',
    });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('logs in user, protects private routes, and supports profile & password updates', async () => {
    await request(app).post('/api/auth/register').send({
      fullName: 'Priya Sharma',
      email: 'priya@shnoor.com',
      password: 'Password123!',
    });

    const unauth = await request(app).get('/api/auth/me');
    expect(unauth.status).toBe(401);

    const badLogin = await request(app).post('/api/auth/login').send({
      email: 'priya@shnoor.com',
      password: 'WrongPassword!',
    });
    expect(badLogin.status).toBe(401);

    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'priya@shnoor.com',
      password: 'Password123!',
    });
    expect(loginRes.status).toBe(200);
    const token = loginRes.body.data.token as string;

    const meRes = await request(app)
      .get('/api/users/me')
      .set('Authorization', `Bearer ${token}`);
    expect(meRes.status).toBe(200);
    expect(meRes.body.data.fullName).toBe('Priya Sharma');

    const updateRes = await request(app)
      .put('/api/users/profile')
      .set('Authorization', `Bearer ${token}`)
      .send({ fullName: 'Priya S.', company: 'Shnoor Tech', themePreference: 'dark' });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.data.fullName).toBe('Priya S.');
    expect(updateRes.body.data.themePreference).toBe('dark');

    const pwRes = await request(app)
      .put('/api/auth/change-password')
      .set('Authorization', `Bearer ${token}`)
      .send({ currentPassword: 'Password123!', newPassword: 'NewPassword456!' });
    expect(pwRes.status).toBe(200);

    const reLogin = await request(app).post('/api/auth/login').send({
      email: 'priya@shnoor.com',
      password: 'NewPassword456!',
    });
    expect(reLogin.status).toBe(200);
  });

  it('enforces ADMIN role permissions on user role & status updates', async () => {
    const empReg = await request(app).post('/api/auth/register').send({
      fullName: 'Employee One',
      email: 'emp1@shnoor.com',
      password: 'Password123!',
    });
    const empToken = empReg.body.data.token as string;
    const empId = empReg.body.data.user.id as string;

    const forbidden = await request(app)
      .patch(`/api/users/${empId}/role`)
      .set('Authorization', `Bearer ${empToken}`)
      .send({ role: 'MANAGER' });
    expect(forbidden.status).toBe(403);

    await User.create({
      fullName: 'Admin User',
      email: 'admin@shnoor.com',
      password: 'Password123!',
      role: 'ADMIN',
      company: 'Shnoor LLC',
    });

    const adminLogin = await request(app).post('/api/auth/login').send({
      email: 'admin@shnoor.com',
      password: 'Password123!',
    });
    const adminToken = adminLogin.body.data.token as string;

    const promoteRes = await request(app)
      .patch(`/api/users/${empId}/role`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ role: 'MANAGER' });
    expect(promoteRes.status).toBe(200);
    expect(promoteRes.body.data.role).toBe('MANAGER');
  });
});
