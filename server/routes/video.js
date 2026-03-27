import express from 'express';
import { getProvider, makeProviderRequest } from '../services/providerService.js';

const router = express.Router();

// Video generation endpoint - supports multiple providers
router.post('/generate', async (req, res) => {
  try {
    const { prompt, model, image, duration, fps, provider: providerId } = req.body;
    
    if (!prompt) {
      return res.status(400).json({ error: 'Prompt required' });
    }

    // Determine provider from request or model prefix
    let targetProviderId = providerId;
    let modelId = model;
    
    if (!targetProviderId) {
      if (modelId?.startsWith('blackboxai/')) {
        targetProviderId = 'blackbox';
      } else {
        targetProviderId = req.config.defaultProvider || 'blackbox';
      }
    }
    
    const provider = getProvider(req.config, targetProviderId);
    
    if (!provider) {
      return res.status(400).json({ 
        error: `Provider "${targetProviderId}" not found` 
      });
    }
    
    if (!provider.enabled) {
      return res.status(400).json({ 
        error: `Provider "${provider.name}" is disabled` 
      });
    }
    
    if (!provider.apiKey) {
      return res.status(503).json({ 
        error: `Provider "${provider.name}" is not configured` 
      });
    }

    if (!modelId) {
      modelId = 'blackboxai/google/veo-2';
    }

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
      ...(duration && { duration }),
      ...(fps && { fps })
    };
    
    const startTime = Date.now();
    
    const { response } = await makeProviderRequest(
      provider,
      '/chat/completions',
      requestData,
      { timeout: 300000 } // 5 minutes for video
    );
    
    const result = response.data;
    
    if (result.choices && result.choices[0]?.message?.content) {
      const content = result.choices[0].message.content;
      
      res.setHeader('X-Provider', provider.id);
      res.setHeader('X-Response-Time', Date.now() - startTime);
      
      res.json({
        success: true,
        provider: provider.id,
        data: [{
          url: content,
          revised_prompt: prompt
        }],
        id: result.id
      });
    } else {
      res.setHeader('X-Provider', provider.id);
      res.json(result);
    }
  } catch (error) {
    console.error('Video generation error:', error.response?.data || error.message);
    
    res.status(error.response?.status || 500).json({
      error: error.response?.data?.error?.message || 'Video generation failed',
      provider: error.provider?.name || 'unknown',
      details: error.response?.data || null
    });
  }
});

// Get video status (for async generation)
router.get('/status/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { provider: providerId } = req.query;
    
    let targetProviderId = providerId || req.config.defaultProvider || 'blackbox';
    const provider = getProvider(req.config, targetProviderId);
    
    if (!provider || !provider.apiKey) {
      return res.status(503).json({ 
        error: `Provider "${targetProviderId}" is not configured` 
      });
    }

    const { response } = await makeProviderRequest(
      provider,
      `/videos/generations/${id}`,
      null,
      { method: 'GET' }
    );
    
    res.json({
      ...response.data,
      provider: provider.id
    });
  } catch (error) {
    console.error('Video status error:', error.response?.data || error.message);
    res.status(error.response?.status || 500).json({
      error: 'Failed to get video status',
      provider: error.provider?.name || 'unknown'
    });
  }
});

export default router;
