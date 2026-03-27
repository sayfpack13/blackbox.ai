/**
 * Provider Router Middleware
 * Determines which provider to use for a request
 */

import { getModelRegistry } from '../services/modelRegistry.js';
import { createProviderService } from '../services/providerService.js';

/**
 * Middleware to inject provider service into request
 */
export function injectProviderService(req, res, next) {
  req.providerService = createProviderService(req.config, req.configPath);
  next();
}

/**
 * Determine provider for the request
 * Priority: explicit provider param > model prefix > default provider
 */
export function determineProvider(req, res, next) {
  const { model, provider: explicitProvider } = req.body;
  const providerService = req.providerService;
  
  let provider;
  let providerId;
  
  // 1. Check for explicit provider parameter
  if (explicitProvider) {
    provider = providerService.getProvider(explicitProvider);
    if (!provider) {
      return res.status(400).json({ 
        error: `Provider "${explicitProvider}" not found` 
      });
    }
    providerId = explicitProvider;
  }
  // 2. Infer from model ID prefix
  else if (model) {
    // Check for provider-specific prefixes
    if (model.startsWith('blackboxai/')) {
      providerId = 'blackbox';
    } else {
      // Check model registry
      const registry = getModelRegistry();
      const registryProvider = registry.getProviderForModel(model);
      
      if (registryProvider) {
        providerId = registryProvider;
      }
    }
    
    if (providerId) {
      provider = providerService.getProvider(providerId);
    }
  }
  
  // 3. Fall back to default provider
  if (!provider) {
    provider = providerService.getDefaultProvider();
    providerId = provider?.id || 'blackbox';
  }
  
  // Check if provider is configured
  if (!provider) {
    return res.status(503).json({ 
      error: 'No provider configured' 
    });
  }
  
  if (!provider.enabled) {
    return res.status(503).json({ 
      error: `Provider "${provider.name}" is disabled` 
    });
  }
  
  if (!provider.apiKey) {
    return res.status(503).json({ 
      error: `Provider "${provider.name}" is not configured. Please add an API key in the admin panel.` 
    });
  }
  
  // Attach provider info to request
  req.provider = provider;
  req.providerId = providerId;
  
  next();
}

/**
 * Middleware specifically for chat requests
 */
export function routeChatRequest(req, res, next) {
  // Set request type for timeout handling
  req.requestType = 'chat';
  determineProvider(req, res, next);
}

/**
 * Middleware specifically for image requests
 */
export function routeImageRequest(req, res, next) {
  req.requestType = 'image';
  determineProvider(req, res, next);
}

/**
 * Middleware specifically for video requests
 */
export function routeVideoRequest(req, res, next) {
  req.requestType = 'video';
  determineProvider(req, res, next);
}

/**
 * Validate that a model exists for the provider
 */
export function validateModel(req, res, next) {
  const { model } = req.body;
  const { provider } = req;
  
  if (!model) {
    return res.status(400).json({ 
      error: 'Model is required' 
    });
  }
  
  // Check if model is in provider's list (if available)
  const registry = getModelRegistry();
  const allModels = registry.getAllModels();
  const modelInfo = allModels.find(m => m.id === model);
  
  if (modelInfo && modelInfo.provider !== req.providerId) {
    // Model exists but for different provider - could warn or auto-switch
    console.log(`Model ${model} belongs to ${modelInfo.provider}, but using ${req.providerId}`);
  }
  
  req.modelInfo = modelInfo;
  next();
}
