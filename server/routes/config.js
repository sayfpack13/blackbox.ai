import express from 'express';
import { requireAuth, requireApiKey } from '../middleware/auth.js';
import fs from 'fs/promises';

const router = express.Router();

// Get current configuration (requires JWT auth)
router.get('/get', requireAuth, async (req, res) => {
  try {
    res.json({
      apiKey: req.config.apiKey ? '••••••••' + req.config.apiKey.slice(-4) : '', // Masked API key
      defaultModel: req.config.defaultModel,
      apiBaseUrl: req.config.apiBaseUrl,
      hasApiKey: !!req.config.apiKey
    });
  } catch (error) {
    console.error('Config get error:', error);
    res.status(500).json({ error: 'Failed to get configuration' });
  }
});

// Update configuration (requires JWT auth)
router.post('/update', requireAuth, async (req, res) => {
  try {
    const { apiKey, defaultModel, apiBaseUrl } = req.body;
    
    // Update config
    if (apiKey !== undefined) req.config.apiKey = apiKey;
    if (defaultModel) req.config.defaultModel = defaultModel;
    if (apiBaseUrl) req.config.apiBaseUrl = apiBaseUrl;
    
    await fs.writeFile(req.configPath, JSON.stringify(req.config, null, 2));
    
    res.json({
      success: true,
      message: 'Configuration updated successfully',
      config: {
        hasApiKey: !!req.config.apiKey,
        defaultModel: req.config.defaultModel,
        apiBaseUrl: req.config.apiBaseUrl
      }
    });
  } catch (error) {
    console.error('Config update error:', error);
    res.status(500).json({ error: 'Failed to update configuration' });
  }
});

// Check if API is configured (public)
router.get('/status', (req, res) => {
  res.json({
    configured: !!req.config.apiKey,
    defaultModel: req.config.defaultModel
  });
});

export default router;
