import express from 'express';
import axios from 'axios';
import { requireApiKey } from '../middleware/auth.js';

const router = express.Router();
router.use(requireApiKey);

// Image generation endpoint
router.post('/generate', async (req, res) => {
  try {
    const { prompt, model, negativePrompt, width, height, steps } = req.body;
    
    if (!prompt) {
      return res.status(400).json({ error: 'Prompt required' });
    }
    
    const modelId = model || 'blackboxai/black-forest-labs/flux-schnell';
    const apiKey = req.config.apiKey;
    const apiBaseUrl = req.config.apiBaseUrl || 'https://api.blackbox.ai';
    
    // Prepare request
    const requestData = {
      model: modelId,
      prompt: prompt,
      negative_prompt: negativePrompt || '',
      width: width || 1024,
      height: height || 1024,
      steps: steps || 30
    };
    
    // Try different possible endpoints for image generation
    let response;
    try {
      // First try: /images/generations endpoint
      response = await axios.post(
        `${apiBaseUrl}/images/generations`,
        requestData,
        {
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
          }
        }
      );
    } catch (firstError) {
      try {
        // Second try: /image/generate endpoint
        response = await axios.post(
          `${apiBaseUrl}/image/generate`,
          requestData,
          {
            headers: {
              'Authorization': `Bearer ${apiKey}`,
              'Content-Type': 'application/json'
            }
          }
        );
      } catch (secondError) {
        // Third try: /v1/images/generations endpoint
        response = await axios.post(
          `${apiBaseUrl}/v1/images/generations`,
          requestData,
          {
            headers: {
              'Authorization': `Bearer ${apiKey}`,
              'Content-Type': 'application/json'
            }
          }
        );
      }
    }
    
    res.json(response.data);
  } catch (error) {
    console.error('Image generation error:', error.response?.data || error.message);
    res.status(error.response?.status || 500).json({
      error: error.response?.data?.error?.message || 'Image generation failed'
    });
  }
});

// Image editing endpoint
router.post('/edit', async (req, res) => {
  try {
    const { image, prompt, model } = req.body;
    
    if (!image || !prompt) {
      return res.status(400).json({ error: 'Image and prompt required' });
    }
    
    const modelId = model || 'blackboxai/gemini-flash-edit';
    const apiKey = req.config.apiKey;
    const apiBaseUrl = req.config.apiBaseUrl || 'https://api.blackbox.ai';
    
    const requestData = {
      model: modelId,
      image: image,
      prompt: prompt
    };
    
    const response = await axios.post(
      `${apiBaseUrl}/images/edit`,
      requestData,
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        }
      }
    );
    
    res.json(response.data);
  } catch (error) {
    console.error('Image edit error:', error.response?.data || error.message);
    res.status(error.response?.status || 500).json({
      error: error.response?.data?.error?.message || 'Image edit failed'
    });
  }
});

export default router;
