import fs from 'fs/promises';

/**
 * Provider Service - Manages AI provider configurations and requests
 */

class ProviderService {
  constructor(config, configPath) {
    this.config = config;
    this.configPath = configPath;
  }

  /**
   * Get a specific provider by ID
   */
  getProvider(providerId) {
    return this.config.providers?.[providerId] || null;
  }

  /**
   * Get all providers
   */
  getAllProviders() {
    return this.config.providers || {};
  }

  /**
   * Get only enabled providers
   */
  getActiveProviders() {
    const providers = this.config.providers || {};
    return Object.values(providers).filter(p => p.enabled && p.apiKey);
  }

  /**
   * Get the default provider
   */
  getDefaultProvider() {
    const defaultId = this.config.defaultProvider || 'blackbox';
    return this.getProvider(defaultId);
  }

  /**
   * Get provider IDs for a model type
   */
  getProvidersForType(type) {
    const providers = this.getActiveProviders();
    return providers.filter(p => {
      const models = p.models?.[type] || [];
      return models.length > 0;
    });
  }

  /**
   * Determine which provider a model belongs to
   */
  getProviderForModel(modelId) {
    const providers = this.getAllProviders();
    
    for (const [providerId, provider] of Object.entries(providers)) {
      // Check all model types
      for (const type of ['chat', 'vision', 'image', 'video']) {
        const models = provider.models?.[type] || [];
        if (models.includes(modelId)) {
          return provider;
        }
      }
      
      // Check by prefix (e.g., "blackboxai/" -> blackbox)
      if (modelId.startsWith(`${providerId}/`) || modelId.startsWith(`${providerId}-`)) {
        return provider;
      }
    }
    
    // Default provider if no match
    return this.getDefaultProvider();
  }

  /**
   * Update a provider's configuration
   */
  async updateProvider(providerId, updates) {
    if (!this.config.providers[providerId]) {
      throw new Error(`Provider "${providerId}" not found`);
    }

    this.config.providers[providerId] = {
      ...this.config.providers[providerId],
      ...updates
    };

    await this.saveConfig();
    return this.config.providers[providerId];
  }

  /**
   * Set provider API key
   */
  async setApiKey(providerId, apiKey) {
    return this.updateProvider(providerId, { apiKey });
  }

  /**
   * Enable/disable a provider
   */
  async setEnabled(providerId, enabled) {
    return this.updateProvider(providerId, { enabled });
  }

  /**
   * Set default provider
   */
  async setDefaultProvider(providerId) {
    if (!this.config.providers[providerId]) {
      throw new Error(`Provider "${providerId}" not found`);
    }

    this.config.defaultProvider = providerId;
    await this.saveConfig();
    return providerId;
  }

  /**
   * Update provider models
   */
  async updateProviderModels(providerId, models) {
    return this.updateProvider(providerId, { models });
  }

  /**
   * Record provider stats
   */
  async recordStats(providerId, success, responseTime, error = null) {
    const provider = this.config.providers[providerId];
    if (!provider) return;

    const stats = provider.stats || {
      lastSuccess: null,
      lastError: null,
      totalRequests: 0,
      totalErrors: 0,
      avgResponseTime: 0
    };

    stats.totalRequests += 1;
    
    if (success) {
      stats.lastSuccess = Date.now();
      // Update rolling average response time
      stats.avgResponseTime = Math.round(
        ((stats.avgResponseTime * (stats.totalRequests - 1)) + responseTime) / stats.totalRequests
      );
    } else {
      stats.lastError = { timestamp: Date.now(), message: error };
      stats.totalErrors += 1;
    }

    await this.updateProvider(providerId, { stats });
  }

  /**
   * Test provider connection
   */
  async testConnection(providerId) {
    const provider = this.getProvider(providerId);
    if (!provider) {
      return { success: false, error: 'Provider not found' };
    }

    if (!provider.apiKey) {
      return { success: false, error: 'API key not configured' };
    }

    const startTime = Date.now();
    
    try {
      const response = await fetch(`${provider.apiBaseUrl}/models`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${provider.apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      const responseTime = Date.now() - startTime;

      if (response.ok) {
        await this.recordStats(providerId, true, responseTime);
        return { 
          success: true, 
          responseTime,
          status: response.status 
        };
      } else {
        const error = `HTTP ${response.status}: ${response.statusText}`;
        await this.recordStats(providerId, false, responseTime, error);
        return { 
          success: false, 
          error,
          status: response.status 
        };
      }
    } catch (error) {
      const responseTime = Date.now() - startTime;
      await this.recordStats(providerId, false, responseTime, error.message);
      return { 
        success: false, 
        error: error.message 
      };
    }
  }

  /**
   * Make a request to a provider
   */
  async makeRequest(providerId, endpoint, payload, options = {}) {
    const provider = this.getProvider(providerId);
    
    if (!provider) {
      throw new Error(`Provider "${providerId}" not found`);
    }

    if (!provider.apiKey) {
      throw new Error(`Provider "${providerId}" is not configured`);
    }

    const url = `${provider.apiBaseUrl}${endpoint}`;
    const type = options.type || 'chat';
    const timeout = provider.timeout?.[type] || 60000;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    const startTime = Date.now();

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${provider.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload),
        signal: controller.signal
      });

      clearTimeout(timeoutId);
      const responseTime = Date.now() - startTime;

      if (!response.ok) {
        const errorText = await response.text();
        let errorMessage;
        try {
          const errorJson = JSON.parse(errorText);
          errorMessage = errorJson.error?.message || errorJson.error || errorText;
        } catch {
          errorMessage = errorText;
        }
        
        await this.recordStats(providerId, false, responseTime, errorMessage);
        throw new Error(`${provider.name} error: ${errorMessage}`);
      }

      await this.recordStats(providerId, true, responseTime);
      return response;

    } catch (error) {
      clearTimeout(timeoutId);
      
      if (error.name === 'AbortError') {
        await this.recordStats(providerId, false, timeout, 'Request timeout');
        throw new Error(`${provider.name} request timed out after ${timeout}ms`);
      }
      
      throw error;
    }
  }

  /**
   * Make a streaming request to a provider
   */
  async makeStreamingRequest(providerId, endpoint, payload, options = {}) {
    const provider = this.getProvider(providerId);
    
    if (!provider) {
      throw new Error(`Provider "${providerId}" not found`);
    }

    if (!provider.apiKey) {
      throw new Error(`Provider "${providerId}" is not configured`);
    }

    const url = `${provider.apiBaseUrl}${endpoint}`;
    const type = options.type || 'chat';
    const timeout = provider.timeout?.[type] || 60000;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    const startTime = Date.now();

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${provider.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ ...payload, stream: true }),
        signal: controller.signal
      });

      if (!response.ok) {
        clearTimeout(timeoutId);
        const errorText = await response.text();
        let errorMessage;
        try {
          const errorJson = JSON.parse(errorText);
          errorMessage = errorJson.error?.message || errorJson.error || errorText;
        } catch {
          errorMessage = errorText;
        }
        
        const responseTime = Date.now() - startTime;
        await this.recordStats(providerId, false, responseTime, errorMessage);
        throw new Error(`${provider.name} error: ${errorMessage}`);
      }

      return { response, provider, startTime, controller, timeoutId };

    } catch (error) {
      clearTimeout(timeoutId);
      
      if (error.name === 'AbortError') {
        await this.recordStats(providerId, false, timeout, 'Request timeout');
        throw new Error(`${provider.name} request timed out after ${timeout}ms`);
      }
      
      throw error;
    }
  }

  /**
   * Save config to file
   */
  async saveConfig() {
    await fs.writeFile(this.configPath, JSON.stringify(this.config, null, 2));
  }

  /**
   * Get provider status summary
   */
  getStatusSummary() {
    const providers = this.getAllProviders();
    const summary = {};

    for (const [id, provider] of Object.entries(providers)) {
      const stats = provider.stats || {};
      const totalModels = Object.values(provider.models || {}).flat().length;
      
      summary[id] = {
        id: provider.id,
        name: provider.name,
        enabled: provider.enabled,
        configured: !!provider.apiKey,
        modelCount: totalModels,
        lastSuccess: stats.lastSuccess,
        lastError: stats.lastError,
        totalRequests: stats.totalRequests || 0,
        totalErrors: stats.totalErrors || 0,
        avgResponseTime: stats.avgResponseTime || 0,
        errorRate: stats.totalRequests > 0 
          ? Math.round((stats.totalErrors / stats.totalRequests) * 100) 
          : 0
      };
    }

    return summary;
  }
}

// Export factory function
export function createProviderService(config, configPath) {
  return new ProviderService(config, configPath);
}
