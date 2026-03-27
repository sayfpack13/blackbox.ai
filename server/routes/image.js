import express from 'express';
import { getProvider, makeProviderRequest } from '../services/providerService.js';

const router = express.Router();

// Image generation endpoint - supports multiple providers
router.post('/generate', async (req, res) => {
  try {
    const { prompt, model, negativePrompt, width, height, provider: providerId } = req.body;
    
    if (!prompt) {
      return res.status(400).json({ error: 'Prompt required' });
    }

    // Determine provider from request or model prefix
    let targetProviderId = providerId;
    let modelId = model;
    
    // Auto-detect provider from model prefix if not specified
    if (!targetProviderId) {
      if (modelId?.startsWith('blackboxai/')) {
        targetProviderId = 'blackbox';
      } else {
        targetProviderId = req.config.defaultProvider || 'blackbox';
      }
    }
    
    // Get provider configuration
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

    // Use default image model if not specified
    if (!modelId) {
      modelId = 'blackboxai/black-forest-labs/flux-schnell';
    }

    const apiBaseUrl = provider.apiBaseUrl || 'https://api.blackbox.ai/v1';
    
    // Blackbox AI uses the chat completions endpoint for image generation
    const fullPrompt = negativePrompt 
      ? `${prompt}. Avoid: ${negativePrompt}`
      : prompt;
    
    const requestData = {
      model: modelId,
      messages: [
        {
          role: 'user',
          content: fullPrompt
        }
      ],
      ...(width && { width }),
      ...(height && { height })
    };
    
    const startTime = Date.now();
    
    const { response } = await makeProviderRequest(
      provider,
      '/chat/completions',
      requestData,
      { timeout: 120000 }
    );
    
    const result = response.data;
    
    // Transform response to a more standard format
    if (result.choices && result.choices[0]?.message?.content) {
      const content = result.choices[0].message.content;
      
      res.setHeader('X-Provider', provider.id);
      res.setHeader('X-Response-Time', Date.now() - startTime);
      
      res.json({
        success: true,
        provider: provider.id,
        data: [{
          url: content.startsWith('http') ? content : content,
          revised_prompt: prompt
        }]
      });
    } else {
      res.setHeader('X-Provider', provider.id);
      res.json(result);
    }
  } catch (error) {
    console.error('Image generation error:', error.response?.data || error.message);
    
    const providerName = error.provider?.name || 'unknown';
    
    res.status(error.response?.status || 500).json({
      error: error.response?.data?.error?.message || 'Image generation failed',
      provider: providerName,
      details: error.response?.data || null
    });
  }
});

// Image editing endpoint - supports multiple providers
router.post('/edit', async (req, res) => {
  try {
    const { image, prompt, model, provider: providerId } = req.body;
    
    if (!image || !prompt) {
      return res.status(400).json({ error: 'Image and prompt required' });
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
    
    if (!provider.enabled || !provider.apiKey) {
      return res.status(503).json({ 
        error: `Provider "${provider.name}" is not configured` 
      });
    }

    if (!modelId) {
      modelId = 'blackboxai/nano-banana/edit';
    }

    const apiBaseUrl = provider.apiBaseUrl || 'https://api.blackbox.ai/v1';
    
    const requestData = {
      model: modelId,
      messages: [
        {
          role: 'user',
          content: [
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
          ]
        }
      ]
    };
    
    const startTime = Date.now();
    
    const { response } = await makeProviderRequest(
      provider,
      '/chat/completions',
      requestData,
      { timeout: 120000 }
    );
    
    const result = response.data;
    
    if (result.choices && result.choices[0]?.message?.content) {
      res.setHeader('X-Provider', provider.id);
      res.setHeader('X-Response-Time', Date.now() - startTime);
      
      res.json({
        success: true,
        provider: provider.id,
        data: [{
          url: result.choices[0].message.content,
          revised_prompt: prompt
        }]
      });
    } else {
      res.setHeader('X-Provider', provider.id);
      res.json(result);
    }
  } catch (error) {
    console.error('Image edit error:', error.response?.data || error.message);
    
    res.status(error.response?.status || 500).json({
      error: error.response?.data?.error?.message || 'Image edit failed',
      provider: error.provider?.name || 'unknown',
      details: error.response?.data || null
    });
  }
});

export default router;
