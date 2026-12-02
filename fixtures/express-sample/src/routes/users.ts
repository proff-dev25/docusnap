import { Router } from 'express';

export const usersRouter = Router();

/**
 * List users
 * Returns a paginated collection of user records.
 */
usersRouter.get('/', listUsers);

/** Fetch a single user by id */
usersRouter.get('/:id', getUser);

/** Create a user */
usersRouter.post('/', createUser);

/** Update a user */
usersRouter.patch('/:id', updateUser);

/** Delete a user */
usersRouter.delete('/:id', deleteUser);

function listUsers(_req: unknown, res: { json: (v: unknown) => void }) {
  res.json([]);
}
function getUser(_req: unknown, res: { json: (v: unknown) => void }) {
  res.json({});
}
function createUser(_req: unknown, res: { status: (n: number) => { json: (v: unknown) => void } }) {
  res.status(201).json({});
}
function updateUser(_req: unknown, res: { json: (v: unknown) => void }) {
  res.json({});
}
function deleteUser(_req: unknown, res: { status: (n: number) => { end: () => void } }) {
  res.status(204).end();
}
