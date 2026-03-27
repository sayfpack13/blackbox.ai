import fs from 'fs/promises';
import path from 'path';
import { parseAllModels, categorizeModel } from '../utils/modelParser.js';

/**
 * Model Registry - Manages model definitions and categorization
 */

class ModelRegistry {
  constructor() {
    this.models = {};
    this.metadata = {};
    this.loaded = false;
  }

  /**
   * Load models from JSON files or parse from .txt
   */
  async load(modelsDir, rootDir) {
    try {
      // Try to load from JSON files first
      await this.loadFromJson(modelsDir);
      this.loaded = true;
      console.log('Model registry loaded from JSON files');
    } catch (error) {
      console.log('JSON files not found, parsing from .txt files...');
      
      // Parse from .txt files
      const parsed = await parseAllModels(rootDir);
      
      for (const [provider, data] of Object.entries(parsed)) {
        this.models[provider] = data.models;
        this.metadata[provider] = data.metadata;
      }
      
      this.loaded = true;
      console.log('Model registry loaded from .txt files');
    }
  }

  /**
   * Load from pre-generated JSON files
   */
  async loadFromJson(modelsDir) {
    const providers = ['blackbox', 'chutes', 'nanogpt'];
    
    for (const provider of providers) {
      const filePath = path.join(modelsDir, `${provider}.json`);
      try {
        const content = await fs.readFile(filePath, 'utf-8');
        const data = JSON.parse(content);
        this.models[provider] = data.models;
        this.metadata[provider] = data.metadata;
      } catch (error) {
        console.log(`No JSON file for ${provider}, will use empty models`);
        this.models[provider] = { chat: [], vision: [], image: [], video: [], imageEdit: [] };
        this.metadata[provider] = {};
      }
    }
  }

  /**
   * Get all models for a provider
   */
  getProviderModels(providerId) {
    return this.models[providerId] || { chat: [], vision: [], image: [], video: [], imageEdit: [] };
  }

  /**
   * Get models by type for a provider
   */
  getModelsByType(providerId, type) {
    const providerModels = this.getProviderModels(providerId);
    return providerModels[type] || [];
  }

  /**
   * Get model metadata
   */
  getModelMetadata(providerId, modelId) {
    return this.metadata[providerId]?.[modelId] || null;
  }

  /**
   * Get all models across all providers with provider info
   */
  getAllModels() {
    const allModels = [];
    
    for (const [providerId, models] of Object.entries(this.models)) {
      for (const [type, modelList] of Object.entries(models)) {
        for (const modelId of modelList) {
          allModels.push({
            id: modelId,
            type,
            provider: providerId,
            ...this.getModelMetadata(providerId, modelId)
          });
        }
      }
    }
    
    return allModels;
  }

  /**
   * Search models across all providers
   */
  searchModels(query, options = {}) {
    const { provider, type, free } = options;
    const lowerQuery = query.toLowerCase();
    
    let results = this.getAllModels();
    
    // Filter by provider
    if (provider) {
      results = results.filter(m => m.provider === provider);
    }
    
    // Filter by type
    if (type) {
      results = results.filter(m => m.type === type);
    }
    
    // Filter by free tier
    if (free !== undefined) {
      results = results.filter(m => m.free === free);
    }
    
    // Search by query
    if (query) {
      results = results.filter(m => 
        m.id.toLowerCase().includes(lowerQuery) ||
        m.name?.toLowerCase().includes(lowerQuery)
      );
    }
    
    return results;
  }

  /**
   * Get available model types for a provider
   */
  getAvailableTypes(providerId) {
    const models = this.getProviderModels(providerId);
    return Object.entries(models)
      .filter(([_, list]) => list.length > 0)
      .map(([type, _]) => type);
  }

  /**
   * Check if a model exists
   */
  modelExists(modelId) {
    for (const providerModels of Object.values(this.models)) {
      for (const modelList of Object.values(providerModels)) {
        if (modelList.includes(modelId)) {
          return true;
        }
      }
    }
    return false;
  }

  /**
   * Get the provider for a model
   */
  getProviderForModel(modelId) {
    for (const [providerId, providerModels] of Object.entries(this.models)) {
      for (const modelList of Object.values(providerModels)) {
        if (modelList.includes(modelId)) {
          return providerId;
        }
      }
    }
    return null;
  }

  /**
   * Get models grouped by category for client consumption
   */
  getModelsForClient(providerId = null) {
    if (providerId) {
      return {
        [providerId]: {
          models: this.getProviderModels(providerId),
          metadata: this.metadata[providerId] || {}
        }
      };
    }
    
    const result = {};
    for (const [pid, models] of Object.entries(this.models)) {
      result[pid] = {
        models,
        metadata: this.metadata[pid] || {}
      };
    }
    return result;
  }

  /**
   * Get summary stats
   */
  getStats() {
    const stats = {};
    
    for (const [providerId, models] of Object.entries(this.models)) {
      stats[providerId] = {
        chat: models.chat?.length || 0,
        vision: models.vision?.length || 0,
        image: models.image?.length || 0,
        video: models.video?.length || 0,
        imageEdit: models.imageEdit?.length || 0,
        total: Object.values(models).flat().length
      };
    }
    
    return stats;
  }
}

// Singleton instance
let registryInstance = null;

/**
 * Get or create the model registry instance
 */
export function getModelRegistry() {
  if (!registryInstance) {
    registryInstance = new ModelRegistry();
  }
  return registryInstance;
}

/**
 * Initialize the model registry
 */
export async function initializeModelRegistry(modelsDir, rootDir) {
  const registry = getModelRegistry();
  await registry.load(modelsDir, rootDir);
  return registry;
}
