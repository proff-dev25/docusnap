import express from 'express';
import { usersRouter } from './routes/users.js';
import { ordersRouter } from './routes/orders.js';

export function createApp() {
  const app = express();
  app.use(express.json());

  /** Health check for uptime monitors */
  app.get('/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.use('/api/users', usersRouter);
  app.use('/api/orders', ordersRouter);

  return app;
}
