
import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import { app } from '../src/index';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

describe('Requests API', () => {
  beforeAll(async () => {
    // Determine which table to clear based on your schema.
    // Assuming table name is "Request" (Prisma default usually capitalizes model name, but depends on map).
    // Better to use deleteMany()
    await prisma.request.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  beforeEach(async () => {
    await prisma.request.deleteMany();
  });

  it('should create a new request', async () => {
    const payload = {
      title: 'Fix login bug',
      type: 'Bug',
      priority: 'High',
      requestedBy: 'Alice',
      description: 'Login throws 500 error'
    };

    const res = await request(app).post('/api/requests').send(payload);
    expect(res.status).toBe(201);
    expect(res.body.title).toBe(payload.title);
    expect(res.body.status).toBe('Open'); // default
    expect(res.body.id).toBeDefined();
  });

  it('should validate required fields and return field errors', async () => {
    const payload = {
      title: 'Missing fields'
    };

    const res = await request(app).post('/api/requests').send(payload);
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Validation failed');
    expect(res.body.details).toBeDefined();
    expect(Array.isArray(res.body.details)).toBe(true);
    // Should have errors for missing required fields
    const fieldNames = res.body.details.map((e: any) => e.path[0]);
    expect(fieldNames).toContain('requestedBy');
  });

  it('should validate enums and return 400', async () => {
    const payload = {
      title: 'Invalid Enum',
      type: 'InvalidType',
      priority: 'High',
      requestedBy: 'Bob'
    };

    const res = await request(app).post('/api/requests').send(payload);
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Validation failed');
    expect(res.body.details).toBeDefined();
  });

  it('should get all requests', async () => {
    await prisma.request.create({
      data: {
        title: 'Request 1',
        type: 'Ops',
        priority: 'Medium',
        requestedBy: 'Charlie'
      }
    });

    const res = await request(app).get('/api/requests');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(1);
  });

  it('should update a request', async () => {
    const created = await prisma.request.create({
      data: {
        title: 'To Update',
        type: 'Ops',
        priority: 'Low',
        requestedBy: 'Dave'
      }
    });

    const res = await request(app).patch(`/api/requests/${created.id}`).send({
      status: 'In Progress'
    });

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('In Progress');
  });

  it('should return 404 for updating non-existent request', async () => {
    const res = await request(app).patch('/api/requests/9999').send({
      status: 'Done'
    });
    expect(res.status).toBe(404);
  });

  it('should delete a request', async () => {
    const created = await prisma.request.create({
      data: {
        title: 'To Delete',
        type: 'Ops',
        priority: 'Low',
        requestedBy: 'Eve'
      }
    });

    const res = await request(app).delete(`/api/requests/${created.id}`);
    expect(res.status).toBe(204);

    const check = await prisma.request.findUnique({ where: { id: created.id } });
    expect(check).toBeNull();
  });

  it('should return 404 for deleting non-existent request', async () => {
    const res = await request(app).delete('/api/requests/9999');
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Request not found');
  });
});
