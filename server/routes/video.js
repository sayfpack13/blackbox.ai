import express from 'express';
import axios from 'axios';
import { requireApiKey } from '../middleware/auth.js';

const router = express.Router();
router.use(requireApiKey);

// Video generation endpoint - uses chat completions endpoint with video models
router.post('/generate', async (req, res) => {
  try {
    const { prompt, model, image, duration, fps } = req.body;
    
    if (!prompt) {
      return res.status(400).json({ error: 'Prompt required' });
    }
    
    const modelId = model || req.config.defaultModel;
    const provider = req.providerContext.provider;
    const apiKey = req.apiKey;
    const apiBaseUrl = provider.apiBaseUrl;
    const timeout = provider.timeout?.video || 300000;
    
    // Build the content array
    let content;
    
    if (image) {
      // Image-to-video: include the image
      content = [
        {
          type: 'text',
          text: prompt
        },
        {
          type: 'image_url',
          image_url: {
            url: image
          }
        }
      ];
    } else {
      // Text-to-video: just the prompt
      content = prompt;
    }
    
    const requestData = {
      model: modelId,
      messages: [
        {
          role: 'user',
          content: content
        }
      ],
      // Video-specific parameters (may be ignored by some models)
      ...(duration && { duration }),
      ...(fps && { fps })
    };
    
    const response = await axios.post(
      `${apiBaseUrl}/chat/completions`,
      requestData,
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        timeout
      }
    );
    
    const result = response.data;
    
    // Transform response
    if (result.choices && result.choices[0]?.message?.content) {
      const content = result.choices[0].message.content;
      
      res.json({
        success: true,
        data: [{
          url: content,
          revised_prompt: prompt
        }],
        id: result.id
      });
    } else {
      res.json(result);
    }
  } catch (error) {
    console.error('Video generation error:', error.response?.data || error.message);
    res.status(error.response?.status || 500).json({
      error: error.response?.data?.error?.message || error.response?.data?.detail || 'Video generation failed'
    });
  }
});

// Get video status (for async generation)
router.get('/status/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const provider = req.providerContext.provider;
    const apiKey = req.apiKey;
    const apiBaseUrl = provider.apiBaseUrl;
    const timeout = provider.timeout?.video || 300000;
    
    const response = await axios.get(
      `${apiBaseUrl}/videos/generations/${id}`,
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`
        },
        timeout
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
