import express from 'express';
import cors from 'cors';

import { config, settingProblems } from './config';
import { connectDb } from './db';
import { errorHandler, wrap } from './middleware/errors';
import authRoutes from './routes/auth';
import engineerRoutes from './routes/engineers';
import projectRoutes from './routes/projects';
import assignmentRoutes from './routes/assignments';

for (const problem of settingProblems()) console.error(problem);

const app = express();
app.disable('x-powered-by');
if (config.clientOrigin) app.use(cors({ origin: config.clientOrigin }));
app.use(express.json({ limit: '50kb' }));

app.use((_req, _res, next) => {
  connectDb().then(() => next(), next);
});

app.get('/api/health', wrap(async (_req, res) => res.json({ ok: true })));
app.use('/api/auth', authRoutes);
app.use('/api/engineers', engineerRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/assignments', assignmentRoutes);
app.use('/api', (_req, res) => res.status(404).json({ message: 'Not found' }));
app.use(errorHandler);

export default app;
