import fs from 'fs/promises';
import path from 'path';

/**
 * Model Parser - Parse .txt model files into structured JSON
 */

// Categorization patterns
const CATEGORIZATION_RULES = {
  vision: [
    'vl-', '-vl', '_vl', 'vision', 'molmo', 'internvl', 'qvq', 
    'pixtral', 'llava', 'cogvlm', 'blip', 'florence'
  ],
  image: [
    'image', 'dall', 'imagen', 'flux', 'sd-', 'stable-diffusion',
    'dreamshaper', 'ideogram', 'recraft', 'seedream', 'hidream',
    'sana', 'photon', 'hunyuan-image', 'nano-banana', 'veo', 
    'playground', 'bria', 'cogvideo', 'sora', 'kling'
  ],
  video: [
    'video', 'veo', 'sora', 'runway', 'kling', 'cogvideo', 
    'mochi', 'animatediff', 'svd', 'hunyuan-video', 'ray-2'
  ],
  imageEdit: [
    '/edit', 'edit-image', 'image-edit', 'inpaint', 'outpaint'
  ]
};

/**
 * Categorize a model by its ID
 */
export function categorizeModel(modelId) {
  const lowerId = modelId.toLowerCase();
  
  // Check image edit first (more specific)
  for (const pattern of CATEGORIZATION_RULES.imageEdit) {
    if (lowerId.includes(pattern)) {
      return 'imageEdit';
    }
  }
  
  // Check video
  for (const pattern of CATEGORIZATION_RULES.video) {
    if (lowerId.includes(pattern)) {
      return 'video';
    }
  }
  
  // Check vision
  for (const pattern of CATEGORIZATION_RULES.vision) {
    if (lowerId.includes(pattern)) {
      return 'vision';
    }
  }
  
  // Check image
  for (const pattern of CATEGORIZATION_RULES.image) {
    if (lowerId.includes(pattern)) {
      return 'image';
    }
  }
  
  // Default to chat
  return 'chat';
}

/**
 * Extract model name from ID
 */
export function extractModelName(modelId) {
  // Handle different ID formats
  // blackboxai/provider/model -> model
  // provider/model -> model
  // model -> model
  
  const parts = modelId.split('/');
  const name = parts[parts.length - 1];
  
  // Clean up modifiers
  return name
    .replace(':free', ' (Free)')
    .replace(':exacto', ' (Exacto)')
    .replace(':thinking', ' (Thinking)')
    .replace(/-/g, ' ')
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * Check if model is free tier
 */
export function isFreeModel(modelId) {
  return modelId.toLowerCase().includes(':free');
}

/**
 * Parse Blackbox models file
 */
export async function parseBlackboxModels(filePath) {
  const content = await fs.readFile(filePath, 'utf-8');
  const lines = content.trim().split('\n');
  
  const models = {
    chat: [],
    vision: [],
    image: [],
    video: [],
    imageEdit: []
  };
  
  const metadata = {};
  
  // Skip the first few lines that might be Claude model names without prefix
  for (const line of lines) {
    const modelId = line.trim();
    if (!modelId) continue;
    
    // Handle models that don't have blackboxai prefix
    const fullId = modelId.startsWith('blackboxai/') ? modelId : modelId;
    
    const category = categorizeModel(fullId);
    models[category].push(fullId);
    
    metadata[fullId] = {
      id: fullId,
      name: extractModelName(fullId),
      free: isFreeModel(fullId),
      provider: 'blackbox'
    };
  }
  
  return { models, metadata };
}

/**
 * Parse Chutes AI models file
 */
export async function parseChutesModels(filePath) {
  const content = await fs.readFile(filePath, 'utf-8');
  const lines = content.trim().split('\n');
  
  const models = {
    chat: [],
    vision: [],
    image: [],
    video: [],
    imageEdit: []
  };
  
  const metadata = {};
  
  for (const line of lines) {
    const modelId = line.trim();
    if (!modelId) continue;
    
    const category = categorizeModel(modelId);
    models[category].push(modelId);
    
    metadata[modelId] = {
      id: modelId,
      name: extractModelName(modelId),
      free: false,
      provider: 'chutes'
    };
  }
  
  return { models, metadata };
}

/**
 * Parse NanoGPT models file
 */
export async function parseNanoGPTModels(filePath) {
  const content = await fs.readFile(filePath, 'utf-8');
  const lines = content.trim().split('\n');
  
  const models = {
    chat: [],
    vision: [],
    image: [],
    video: [],
    imageEdit: []
  };
  
  const metadata = {};
  
  for (const line of lines) {
    const modelId = line.trim();
    if (!modelId) continue;
    
    const category = categorizeModel(modelId);
    models[category].push(modelId);
    
    metadata[modelId] = {
      id: modelId,
      name: extractModelName(modelId),
      free: false,
      provider: 'nanogpt'
    };
  }
  
  return { models, metadata };
}

/**
 * Parse all model files and generate JSON
 */
export async function parseAllModels(rootDir) {
  const results = {};
  
  // Parse Blackbox models
  try {
    const blackboxPath = path.join(rootDir, 'blackbox models.txt');
    const blackboxData = await parseBlackboxModels(blackboxPath);
    results.blackbox = blackboxData;
    console.log(`Parsed Blackbox models: ${Object.values(blackboxData.models).flat().length} total`);
  } catch (error) {
    console.error('Failed to parse Blackbox models:', error.message);
    results.blackbox = { models: { chat: [], vision: [], image: [], video: [], imageEdit: [] }, metadata: {} };
  }
  
  // Parse Chutes models
  try {
    const chutesPath = path.join(rootDir, 'chutes ai models.txt');
    const chutesData = await parseChutesModels(chutesPath);
    results.chutes = chutesData;
    console.log(`Parsed Chutes models: ${Object.values(chutesData.models).flat().length} total`);
  } catch (error) {
    console.error('Failed to parse Chutes models:', error.message);
    results.chutes = { models: { chat: [], vision: [], image: [], video: [], imageEdit: [] }, metadata: {} };
  }
  
  // Parse NanoGPT models
  try {
    const nanogptPath = path.join(rootDir, 'nanogpt models.txt');
    const nanogptData = await parseNanoGPTModels(nanogptPath);
    results.nanogpt = nanogptData;
    console.log(`Parsed NanoGPT models: ${Object.values(nanogptData.models).flat().length} total`);
  } catch (error) {
    console.error('Failed to parse NanoGPT models:', error.message);
    results.nanogpt = { models: { chat: [], vision: [], image: [], video: [], imageEdit: [] }, metadata: {} };
  }
  
  return results;
}

/**
 * Save parsed models to JSON files
 */
export async function saveModelsToFiles(parsedModels, outputDir) {
  await fs.mkdir(outputDir, { recursive: true });
  
  for (const [provider, data] of Object.entries(parsedModels)) {
    const outputPath = path.join(outputDir, `${provider}.json`);
    await fs.writeFile(outputPath, JSON.stringify(data, null, 2));
    console.log(`Saved ${provider} models to ${outputPath}`);
  }
}
