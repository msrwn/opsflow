import 'dotenv/config'; // Ensure env vars are loaded
import express, { Request, Response } from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { RequestSchema, RequestUpdateSchema } from './schema';

// App setup
export const app = express();
const prisma = new PrismaClient();
const port = process.env.PORT || 8000;

app.use(cors());
app.use(express.json());

// Health check
app.get('/api/health', (req: Request, res: Response) => {
  res.json({ ok: true });
});

// GET /api/requests
app.get('/api/requests', async (req: Request, res: Response) => {
  try {
    const requests = await prisma.request.findMany({
      orderBy: { createdAt: 'desc' }
    });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch requests' });
  }
});

// POST /api/requests
app.post('/api/requests', async (req: Request, res: Response) => {
  try {
    const data = RequestSchema.parse(req.body);
    const request = await prisma.request.create({ data });
    res.status(201).json(request);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Validation failed', details: error.issues });
    } else {
      res.status(500).json({ error: 'Failed to create request' });
    }
  }
});

// PATCH /api/requests/:id
app.patch('/api/requests/:id', async (req: Request, res: Response) => {
  const idParam = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  if (!idParam || typeof idParam !== 'string') {
    res.status(400).json({ error: 'Invalid ID' });
    return;
  }
  const id = parseInt(idParam);
  if (isNaN(id)) {
    res.status(400).json({ error: 'Invalid ID' });
    return;
  }

  try {
    const data = RequestUpdateSchema.parse(req.body);
    const request = await prisma.request.update({
      where: { id },
      data
    });
    res.json(request);
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Validation failed', details: error.issues });
    } else if (error.code === 'P2025') {
      res.status(404).json({ error: 'Request not found' });
    } else {
      res.status(500).json({ error: 'Failed to update request' });
    }
  }
});

// DELETE /api/requests/:id
app.delete('/api/requests/:id', async (req: Request, res: Response) => {
  const idParam = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  if (!idParam || typeof idParam !== 'string') {
    res.status(400).json({ error: 'Invalid ID' });
    return;
  }
  const id = parseInt(idParam);
  if (isNaN(id)) {
    res.status(400).json({ error: 'Invalid ID' });
    return;
  }

  try {
    await prisma.request.delete({ where: { id } });
    res.status(204).send();
  } catch (error: any) {
    if (error.code === 'P2025') {
      res.status(404).json({ error: 'Request not found' });
    } else {
      res.status(500).json({ error: 'Failed to delete request' });
    }
  }
});

// Only start server if not in test mode
if (require.main === module) {
  app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
  });
}
