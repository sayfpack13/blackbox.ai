import express from 'express';
import { getProvider, makeProviderRequest, getProviderMetrics, getAllProviders } from '../services/providerService.js';

const router = express.Router();

// Chat completions endpoint - supports multiple providers
router.post('/completions', async (req, res) => {
  try {
    const { messages, model, stream, temperature, maxTokens, provider: providerId } = req.body;
    
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'Messages array required' });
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
        error: `Provider "${targetProviderId}" not found. Available providers: ${Object.keys(req.config.providers || {}).join(', ')}` 
      });
    }
    
    if (!provider.enabled) {
      return res.status(400).json({ 
        error: `Provider "${provider.name}" is disabled` 
      });
    }
    
    if (!provider.apiKey) {
      return res.status(503).json({ 
        error: `Provider "${provider.name}" is not configured. Please add an API key in admin settings.` 
      });
    }

    // Use default model if not specified
    if (!modelId) {
      modelId = req.config.defaultModel || 'blackboxai/z-ai/glm-5';
    }

    const apiBaseUrl = provider.apiBaseUrl || 'https://api.blackbox.ai/v1';
    
    // Prepare request data
    const requestData = {
      model: modelId,
      messages: messages,
      stream: stream || false,
      temperature: temperature || 0.7,
      max_tokens: maxTokens || 2048
    };
    
    const startTime = Date.now();
    
    if (stream) {
      // Handle streaming response
      const { response } = await makeProviderRequest(
        provider,
        '/chat/completions',
        requestData,
        { stream: true }
      );
      
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');
      res.setHeader('X-Provider', provider.id);
      
      response.data.pipe(res);
    } else {
      // Regular response
      const { response } = await makeProviderRequest(
        provider,
        '/chat/completions',
        requestData
      );
      
      // Add provider info to response headers
      res.setHeader('X-Provider', provider.id);
      res.setHeader('X-Response-Time', Date.now() - startTime);
      
      res.json(response.data);
    }
  } catch (error) {
    console.error('Chat error:', error.response?.data || error.message);
    
    const providerName = error.provider?.name || 'unknown';
    const statusCode = error.response?.status || 500;
    const errorMessage = error.response?.data?.error?.message || error.message || 'Chat request failed';
    
    res.status(statusCode).json({
      error: errorMessage,
      provider: providerName,
      details: error.response?.data || null
    });
  }
});

// Get available models (from all providers or specific one)
router.get('/models', async (req, res) => {
  try {
    const { provider: providerId } = req.query;
    
    // If specific provider requested, get models for that provider
    if (providerId) {
      const provider = getProvider(req.config, providerId);
      
      if (!provider) {
        return res.status(404).json({ 
          error: `Provider "${providerId}" not found` 
        });
      }
      
      if (!provider.apiKey) {
        return res.status(503).json({ 
          error: `Provider "${provider.name}" is not configured` 
        });
      }
      
      const { response } = await makeProviderRequest(
        provider,
        '/models',
        null,
        { method: 'GET' }
      );
      
      res.json({
        provider: providerId,
        models: response.data.data || response.data.models || response.data
      });
    } else {
      // Return models from all configured providers
      const providers = getAllProviders(req.config);
      const allModels = [];
      
      for (const [id, provider] of Object.entries(providers)) {
        if (provider.enabled && provider.apiKey) {
          try {
            const { response } = await makeProviderRequest(
              provider,
              '/models',
              null,
              { method: 'GET' }
            );
            
            const models = response.data.data || response.data.models || response.data;
            allModels.push({
              provider: id,
              providerName: provider.name,
              models: Array.isArray(models) ? models : []
            });
          } catch (err) {
            console.error(`Failed to fetch models for ${id}:`, err.message);
            allModels.push({
              provider: id,
              providerName: provider.name,
              models: [],
              error: err.message
            });
          }
        }
      }
      
      res.json({ providers: allModels });
    }
  } catch (error) {
    console.error('Models fetch error:', error.response?.data || error.message);
    res.status(error.response?.status || 500).json({
      error: 'Failed to fetch models',
      details: error.message
    });
  }
});

// Get provider metrics/status
router.get('/status/:providerId', async (req, res) => {
  try {
    const { providerId } = req.params;
    const metrics = getProviderMetrics(providerId);
    
    res.json({
      providerId,
      ...metrics
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
