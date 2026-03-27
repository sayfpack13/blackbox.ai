import fs from 'fs/promises';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const CATEGORIES = new Set(['chat', 'image', 'video', 'vision']);

const GATEWAY_PREFIXES = new Set(['blackboxai', 'blackbox', 'chutes', 'nanogpt']);

function prettifyName(modelId) {
  const parts = modelId.split('/');
  const raw = parts[parts.length - 1] || modelId;
  return raw.replace(/[-_]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

function extractActualProvider(modelId) {
  const parts = modelId.split('/').map((part) => part.trim()).filter(Boolean);

  if (parts.length >= 3 && GATEWAY_PREFIXES.has(parts[0].toLowerCase())) {
    return parts[1].toLowerCase();
  }

  if (parts.length >= 2) {
    return parts[parts.length - 2].toLowerCase();
  }

  return 'unknown';
}

function parseLine(line, providerId) {
  const [metaPart, explicitName] = line.split('|').map((v) => v?.trim());

  if (!metaPart) return null;

  const colonIndex = metaPart.indexOf(':');
  let categoryPart = 'chat';
  let modelId = metaPart;

  if (colonIndex > -1) {
    categoryPart = metaPart.slice(0, colonIndex).trim();
    modelId = metaPart.slice(colonIndex + 1).trim();
  }

  if (!modelId) return null;

  // Ensure model ID is unique per provider by prepending provider if not already prefixed
  const gatewayPrefixes = ['blackboxai/', 'blackbox/', 'chutes/', 'nanogpt/'];
  const hasPrefix = gatewayPrefixes.some((prefix) => modelId.toLowerCase().startsWith(prefix));
  
  // Use the full model ID as-is (with gateway prefix if present)
  // For unprefixed models, they will be duplicated across providers but filtered by provider

  const categories = categoryPart
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .filter((item) => CATEGORIES.has(item));

  if (categories.length === 0) {
    categories.push('chat');
  }

  // Create a unique key combining provider and model ID for React rendering
  const uniqueKey = `${providerId}:${modelId}`;

  return {
    id: modelId,
    uniqueKey,
    name: explicitName || prettifyName(modelId),
    provider: providerId,
    configuredProvider: providerId,
    modelProvider: extractActualProvider(modelId),
    categories
  };
}

export async function loadModelsFromProviderFile(provider) {
  if (!provider?.modelsFile) {
    return [];
  }

  const filePath = join(__dirname, '..', 'data', 'models', `${provider.modelsFile}.txt`);

  try {
    const data = await fs.readFile(filePath, 'utf-8');
    const lines = data.split(/\r?\n/);

    const models = [];
    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) {
        continue;
      }

      const parsed = parseLine(line, provider.id);
      if (parsed) {
        models.push(parsed);
      }
    }

    return models;
  } catch {
    return [];
  }
}

export async function loadAllModels(config) {
  const providerEntries = Object.entries(config.providers || {});
  const all = [];

  for (const [, provider] of providerEntries) {
    if (!provider.enabled) continue;
    const providerModels = await loadModelsFromProviderFile(provider);
    all.push(...providerModels);
  }

  return all;
}

export async function getModelsByCategory(
  config,
  category,
  providerFilter = 'all',
  modelProviderFilter = 'all'
) {
  const allModels = await loadAllModels(config);

  return allModels.filter((model) => {
    const categoryMatch = !category || model.categories.includes(category);
    const providerMatch = providerFilter === 'all' || model.provider === providerFilter;
    const modelProviderMatch =
      modelProviderFilter === 'all' || model.modelProvider === modelProviderFilter;
    return categoryMatch && providerMatch && modelProviderMatch;
  });
}

export async function findModel(config, modelId) {
  if (!modelId) return null;
  const allModels = await loadAllModels(config);
  return allModels.find((model) => model.id === modelId) || null;
}
