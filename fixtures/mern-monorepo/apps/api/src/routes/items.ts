import { Router } from 'express';

export const itemsRouter = Router();

itemsRouter.get('/', listItems);
itemsRouter.post('/', createItem);

function listItems(_req: unknown, res: { json: (v: unknown) => void }) {
  res.json([]);
}
function createItem(_req: unknown, res: { status: (n: number) => { json: (v: unknown) => void } }) {
  res.status(201).json({});
}
