import express from 'express';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import { connectDB } from './server/db.js';
import journalRoutes from './server/routes/journalRoutes.js';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Trust the reverse proxy (required for rate limiting behind a proxy)
  app.set('trust proxy', 1);

  app.use(express.json());

  // Connect to MongoDB (or fallback)
  await connectDB();

  // API Routes
  app.use('/api/journal', journalRoutes);

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static('dist'));
    app.get('*', (req, res) => {
      res.sendFile('dist/index.html', { root: '.' });
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
