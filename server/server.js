import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs/promises';
import authRoutes from './routes/auth.js';
import chatRoutes from './routes/chat.js';
import imageRoutes from './routes/image.js';
import videoRoutes from './routes/video.js';
import configRoutes from './routes/config.js';
import modelsRoutes from './routes/models.js';
import { normalizeConfig } from './utils/config.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Load config
const configPath = join(__dirname, 'config.json');
let config = {};

async function loadConfig() {
  try {
    const data = await fs.readFile(configPath, 'utf-8');
    config = normalizeConfig(JSON.parse(data));
    await fs.writeFile(configPath, JSON.stringify(config, null, 2));
  } catch (error) {
    // Create default config if doesn't exist
    config = normalizeConfig({});
    await fs.writeFile(configPath, JSON.stringify(config, null, 2));
  }
}

loadConfig();

// Make config available to routes
app.use((req, res, next) => {
  req.config = config;
  req.configPath = configPath;
  next();
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/image', imageRoutes);
app.use('/api/video', videoRoutes);
app.use('/api/config', configRoutes);
app.use('/api/models', modelsRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handling
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({ error: err.message || 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Blackbox AI Backend running on port ${PORT}`);
  console.log(`API endpoint: http://localhost:${PORT}/api`);
});
