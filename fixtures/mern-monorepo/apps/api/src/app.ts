import express from 'express';
import { itemsRouter } from './routes/items.js';

const app = express();
app.use('/api/items', itemsRouter);

export default app;
