import express from 'express';
import axios from 'axios';
import { requireApiKey } from '../middleware/auth.js';

const router = express.Router();
router.use(requireApiKey);

// Video generation endpoint
router.post('/generate', async (req, res) => {
  try {
    const { prompt, model, image, duration, fps } = req.body;
    
    if (!prompt) {
      return res.status(400).json({ error: 'Prompt required' });
    }
    
    const modelId = model || 'blackboxai/google/veo-2';
    const apiKey = req.config.apiKey;
    const apiBaseUrl = req.config.apiBaseUrl || 'https://api.blackbox.ai';
    
    const requestData = {
      model: modelId,
      prompt: prompt,
      duration: duration || 5,
      fps: fps || 24
    };
    
    // Add image for image-to-video models
    if (image) {
      requestData.image = image;
    }
    
    // Try different possible endpoints for video generation
    let response;
    try {
      // First try: /videos/generations endpoint
      response = await axios.post(
        `${apiBaseUrl}/videos/generations`,
        requestData,
        {
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
          },
          timeout: 120000 // 2 minutes timeout for video generation
        }
      );
    } catch (firstError) {
      try {
        // Second try: /video/generate endpoint
        response = await axios.post(
          `${apiBaseUrl}/video/generate`,
          requestData,
          {
            headers: {
              'Authorization': `Bearer ${apiKey}`,
              'Content-Type': 'application/json'
            },
            timeout: 120000
          }
        );
      } catch (secondError) {
        // Third try: /v1/videos/generations endpoint
        response = await axios.post(
          `${apiBaseUrl}/v1/videos/generations`,
          requestData,
          {
            headers: {
              'Authorization': `Bearer ${apiKey}`,
              'Content-Type': 'application/json'
            },
            timeout: 120000
          }
        );
      }
    }
    
    res.json(response.data);
  } catch (error) {
    console.error('Video generation error:', error.response?.data || error.message);
    res.status(error.response?.status || 500).json({
      error: error.response?.data?.error?.message || 'Video generation failed'
    });
  }
});

// Get video status (for async generation)
router.get('/status/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const apiKey = req.config.apiKey;
    const apiBaseUrl = req.config.apiBaseUrl || 'https://api.blackbox.ai';
    
    const response = await axios.get(
      `${apiBaseUrl}/videos/generations/${id}`,
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`
        }
      }
    );
    
    res.json(response.data);
  } catch (error) {
    console.error('Video status error:', error.response?.data || error.message);
    res.status(error.response?.status || 500).json({
      error: 'Failed to get video status'
    });
  }
});

export default router;
