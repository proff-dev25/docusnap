import { Router } from 'express';

export const ordersRouter = Router();

/** List orders for the authenticated account */
ordersRouter.get('/', (_req, res) => {
  res.json([]);
});

/** Get order by id */
ordersRouter.get('/:orderId', (_req, res) => {
  res.json({});
});

/** Create order */
ordersRouter.post('/', (_req, res) => {
  res.status(201).json({});
});
