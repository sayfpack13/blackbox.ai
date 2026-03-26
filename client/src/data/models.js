// AI Models categorized by type - based on Blackbox AI models list

export const models = {
  chat: {
    id: 'chat',
    name: 'Chat / Text Generation',
    description: 'Conversational AI and text generation models',
    icon: 'MessageSquare',
    models: [
      // Anthropic Claude
      { id: 'blackboxai/anthropic/claude-opus-4.6', name: 'Claude Opus 4.6', provider: 'Anthropic', free: false },
      { id: 'blackboxai/anthropic/claude-opus-4.5', name: 'Claude Opus 4.5', provider: 'Anthropic', free: false },
      { id: 'blackboxai/anthropic/claude-sonnet-4.6', name: 'Claude Sonnet 4.6', provider: 'Anthropic', free: false },
      { id: 'blackboxai/anthropic/claude-sonnet-4.5', name: 'Claude Sonnet 4.5', provider: 'Anthropic', free: false },
      { id: 'blackboxai/anthropic/claude-haiku-4.5', name: 'Claude Haiku 4.5', provider: 'Anthropic', free: false },
      { id: 'blackboxai/anthropic/claude-3.5-haiku', name: 'Claude 3.5 Haiku', provider: 'Anthropic', free: false },
      
      // OpenAI GPT
      { id: 'blackboxai/openai/gpt-5.2-codex', name: 'GPT-5.2 Codex', provider: 'OpenAI', free: false },
      { id: 'blackboxai/openai/gpt-5.2-chat', name: 'GPT-5.2 Chat', provider: 'OpenAI', free: false },
      { id: 'blackboxai/openai/gpt-5.2', name: 'GPT-5.2', provider: 'OpenAI', free: false },
      { id: 'blackboxai/openai/gpt-5.1', name: 'GPT-5.1', provider: 'OpenAI', free: false },
      { id: 'blackboxai/openai/gpt-5-chat', name: 'GPT-5 Chat', provider: 'OpenAI', free: false },
      { id: 'blackboxai/openai/gpt-4o', name: 'GPT-4o', provider: 'OpenAI', free: false },
      { id: 'blackboxai/openai/gpt-4o-mini', name: 'GPT-4o Mini', provider: 'OpenAI', free: false },
      { id: 'blackboxai/openai/gpt-4-turbo', name: 'GPT-4 Turbo', provider: 'OpenAI', free: false },
      { id: 'blackboxai/openai/gpt-4', name: 'GPT-4', provider: 'OpenAI', free: false },
      { id: 'blackboxai/openai/gpt-3.5-turbo', name: 'GPT-3.5 Turbo', provider: 'OpenAI', free: false },
      { id: 'blackboxai/openai/o3', name: 'O3', provider: 'OpenAI', free: false },
      { id: 'blackboxai/openai/o3-mini', name: 'O3 Mini', provider: 'OpenAI', free: false },
      { id: 'blackboxai/openai/o4-mini', name: 'O4 Mini', provider: 'OpenAI', free: false },
      
      // Google Gemini
      { id: 'blackboxai/google/gemini-3-pro-preview', name: 'Gemini 3 Pro Preview', provider: 'Google', free: false },
      { id: 'blackboxai/google/gemini-3.1-pro-preview', name: 'Gemini 3.1 Pro Preview', provider: 'Google', free: false },
      { id: 'blackboxai/google/gemini-2.5-pro', name: 'Gemini 2.5 Pro', provider: 'Google', free: false },
      { id: 'blackboxai/google/gemini-2.5-flash', name: 'Gemini 2.5 Flash', provider: 'Google', free: false },
      { id: 'blackboxai/google/gemini-2.0-flash-001', name: 'Gemini 2.0 Flash', provider: 'Google', free: false },
      
      // DeepSeek
      { id: 'blackboxai/deepseek/deepseek-v3.2', name: 'DeepSeek V3.2', provider: 'DeepSeek', free: false },
      { id: 'blackboxai/deepseek/deepseek-v3.1-terminus', name: 'DeepSeek V3.1 Terminus', provider: 'DeepSeek', free: false },
      { id: 'blackboxai/deepseek/deepseek-r1', name: 'DeepSeek R1', provider: 'DeepSeek', free: false },
      { id: 'blackboxai/deepseek/deepseek-r1-0528:free', name: 'DeepSeek R1 (Free)', provider: 'DeepSeek', free: true },
      { id: 'blackboxai/deepseek/deepseek-chat', name: 'DeepSeek Chat', provider: 'DeepSeek', free: false },
      
      // Meta LLaMA
      { id: 'blackboxai/meta-llama/llama-4-maverick', name: 'LLaMA 4 Maverick', provider: 'Meta', free: false },
      { id: 'blackboxai/meta-llama/llama-4-scout', name: 'LLaMA 4 Scout', provider: 'Meta', free: false },
      { id: 'blackboxai/meta-llama/llama-3.3-70b-instruct', name: 'LLaMA 3.3 70B', provider: 'Meta', free: false },
      { id: 'blackboxai/meta-llama/llama-3.1-405b-instruct', name: 'LLaMA 3.1 405B', provider: 'Meta', free: false },
      { id: 'blackboxai/meta-llama/llama-3.1-70b-instruct', name: 'LLaMA 3.1 70B', provider: 'Meta', free: false },
      { id: 'blackboxai/meta-llama/llama-3.1-405b-instruct:free', name: 'LLaMA 3.1 405B (Free)', provider: 'Meta', free: true },
      { id: 'blackboxai/meta-llama/llama-3.2-3b-instruct:free', name: 'LLaMA 3.2 3B (Free)', provider: 'Meta', free: true },
      
      // Mistral
      { id: 'blackboxai/mistralai/mistral-large-2512', name: 'Mistral Large', provider: 'Mistral', free: false },
      { id: 'blackboxai/mistralai/mistral-medium-3.1', name: 'Mistral Medium 3.1', provider: 'Mistral', free: false },
      { id: 'blackboxai/mistralai/mistral-small-3.1-24b-instruct:free', name: 'Mistral Small 3.1 (Free)', provider: 'Mistral', free: true },
      { id: 'blackboxai/mistralai/codestral-2508', name: 'Codestral', provider: 'Mistral', free: false },
      
      // Qwen
      { id: 'blackboxai/qwen/qwen3-max', name: 'Qwen3 Max', provider: 'Qwen', free: false },
      { id: 'blackboxai/qwen/qwen3-32b', name: 'Qwen3 32B', provider: 'Qwen', free: false },
      { id: 'blackboxai/qwen/qwen3-coder', name: 'Qwen3 Coder', provider: 'Qwen', free: false },
      { id: 'blackboxai/qwen/qwen3-coder:free', name: 'Qwen3 Coder (Free)', provider: 'Qwen', free: true },
      { id: 'blackboxai/qwen/qwen-max', name: 'Qwen Max', provider: 'Qwen', free: false },
      { id: 'blackboxai/qwen/qwen-plus', name: 'Qwen Plus', provider: 'Qwen', free: false },
      { id: 'blackboxai/qwen/qwen-turbo', name: 'Qwen Turbo', provider: 'Qwen', free: false },
      { id: 'blackboxai/qwen/qwen3-next-80b-a3b-instruct:free', name: 'Qwen3 Next 80B (Free)', provider: 'Qwen', free: true },
      
      // xAI Grok
      { id: 'blackboxai/x-ai/grok-4', name: 'Grok 4', provider: 'xAI', free: false },
      { id: 'blackboxai/x-ai/grok-4-fast', name: 'Grok 4 Fast', provider: 'xAI', free: false },
      { id: 'blackboxai/x-ai/grok-3', name: 'Grok 3', provider: 'xAI', free: false },
      { id: 'blackboxai/x-ai/grok-3-mini', name: 'Grok 3 Mini', provider: 'xAI', free: false },
      
      // Amazon
      { id: 'blackboxai/amazon/nova-premier-v1', name: 'Nova Premier', provider: 'Amazon', free: false },
      { id: 'blackboxai/amazon/nova-pro-v1', name: 'Nova Pro', provider: 'Amazon', free: false },
      { id: 'blackboxai/amazon/nova-lite-v1', name: 'Nova Lite', provider: 'Amazon', free: false },
      { id: 'blackboxai/amazon/nova-micro-v1', name: 'Nova Micro', provider: 'Amazon', free: false },
      
      // Other
      { id: 'blackboxai/cohere/command-a', name: 'Command A', provider: 'Cohere', free: false },
      { id: 'blackboxai/perplexity/sonar-pro', name: 'Sonar Pro', provider: 'Perplexity', free: false },
      { id: 'blackboxai/perplexity/sonar-deep-research', name: 'Sonar Deep Research', provider: 'Perplexity', free: false },
    ]
  },
  
  image: {
    id: 'image',
    name: 'Image Generation',
    description: 'AI-powered image generation from text prompts',
    icon: 'Image',
    models: [
      // Flux
      { id: 'blackboxai/black-forest-labs/flux-1.1-pro-ultra', name: 'Flux 1.1 Pro Ultra', provider: 'Black Forest Labs', free: false },
      { id: 'blackboxai/black-forest-labs/flux-1.1-pro', name: 'Flux 1.1 Pro', provider: 'Black Forest Labs', free: false },
      { id: 'blackboxai/black-forest-labs/flux-kontext-pro', name: 'Flux Kontext Pro', provider: 'Black Forest Labs', free: false },
      { id: 'blackboxai/black-forest-labs/flux-kontext-max', name: 'Flux Kontext Max', provider: 'Black Forest Labs', free: false },
      { id: 'blackboxai/black-forest-labs/flux-schnell', name: 'Flux Schnell', provider: 'Black Forest Labs', free: false },
      { id: 'blackboxai/black-forest-labs/flux-dev', name: 'Flux Dev', provider: 'Black Forest Labs', free: false },
      
      // Google Imagen
      { id: 'blackboxai/google/imagen-4-ultra', name: 'Imagen 4 Ultra', provider: 'Google', free: false },
      { id: 'blackboxai/google/imagen-4', name: 'Imagen 4', provider: 'Google', free: false },
      { id: 'blackboxai/google/imagen-4-fast', name: 'Imagen 4 Fast', provider: 'Google', free: false },
      { id: 'blackboxai/google/imagen-3', name: 'Imagen 3', provider: 'Google', free: false },
      { id: 'blackboxai/google/imagen-3-fast', name: 'Imagen 3 Fast', provider: 'Google', free: false },
      
      // Stable Diffusion
      { id: 'blackboxai/stability-ai/stable-diffusion-3.5-large', name: 'SD 3.5 Large', provider: 'Stability AI', free: false },
      { id: 'blackboxai/stability-ai/stable-diffusion-3.5-medium', name: 'SD 3.5 Medium', provider: 'Stability AI', free: false },
      { id: 'blackboxai/stability-ai/stable-diffusion', name: 'Stable Diffusion', provider: 'Stability AI', free: false },
      
      // Ideogram
      { id: 'blackboxai/ideogram-ai/ideogram-v3', name: 'Ideogram V3', provider: 'Ideogram', free: false },
      { id: 'blackboxai/ideogram-ai/ideogram-v2', name: 'Ideogram V2', provider: 'Ideogram', free: false },
      { id: 'blackboxai/ideogram-ai/ideogram-v2a-turbo', name: 'Ideogram V2A Turbo', provider: 'Ideogram', free: false },
      
      // Other
      { id: 'blackboxai/recraft-ai/recraft-v3', name: 'Recraft V3', provider: 'Recraft', free: false },
      { id: 'blackboxai/recraft-ai/recraft-v3-svg', name: 'Recraft V3 SVG', provider: 'Recraft', free: false },
      { id: 'blackboxai/luma/photon', name: 'Luma Photon', provider: 'Luma', free: false },
      { id: 'blackboxai/luma/photon-flash', name: 'Luma Photon Flash', provider: 'Luma', free: false },
      { id: 'blackboxai/minimax/image-01', name: 'Image-01', provider: 'MiniMax', free: false },
      { id: 'blackboxai/nvidia/sana', name: 'NVIDIA Sana', provider: 'NVIDIA', free: false },
      { id: 'blackboxai/qwen/qwen-image', name: 'Qwen Image', provider: 'Qwen', free: false },
    ]
  },
  
  video: {
    id: 'video',
    name: 'Video Generation',
    description: 'AI-powered video generation from text or images',
    icon: 'Video',
    models: [
      // Google Veo
      { id: 'blackboxai/google/veo-3', name: 'Veo 3', provider: 'Google', free: false },
      { id: 'blackboxai/google/veo-3-fast', name: 'Veo 3 Fast', provider: 'Google', free: false },
      { id: 'blackboxai/google/veo-2', name: 'Veo 2', provider: 'Google', free: false },
      
      // OpenAI Sora
      { id: 'blackboxai/sora-2-text-to-video', name: 'Sora 2 Text-to-Video', provider: 'OpenAI', free: false },
      { id: 'blackboxai/sora-2-text-to-video-pro', name: 'Sora 2 Text-to-Video Pro', provider: 'OpenAI', free: false },
      { id: 'blackboxai/sora-2-image-to-video', name: 'Sora 2 Image-to-Video', provider: 'OpenAI', free: false },
      { id: 'blackboxai/sora-2-image-to-video-pro', name: 'Sora 2 Image-to-Video Pro', provider: 'OpenAI', free: false },
      { id: 'blackboxai/sora-2-video-remix', name: 'Sora 2 Video Remix', provider: 'OpenAI', free: false },
      
      // Other
      { id: 'blackboxai/cogvideox-5b', name: 'CogVideoX 5B', provider: 'CogVideo', free: false },
      { id: 'blackboxai/fast-svd', name: 'Fast SVD', provider: 'Stability', free: false },
      { id: 'blackboxai/fast-animatediff', name: 'Fast AnimateDiff', provider: 'AnimateDiff', free: false },
      { id: 'blackboxai/hunyuan-video-lora', name: 'Hunyuan Video', provider: 'Tencent', free: false },
      { id: 'blackboxai/ray-2', name: 'Ray 2', provider: 'Ray', free: false },
    ]
  },
  
  vision: {
    id: 'vision',
    name: 'Vision / Image Understanding',
    description: 'Models that can analyze and understand images',
    icon: 'Eye',
    models: [
      { id: 'blackboxai/qwen/qwen3-vl-235b-a22b-instruct', name: 'Qwen3 VL 235B', provider: 'Qwen', free: false },
      { id: 'blackboxai/qwen/qwen3-vl-32b-instruct', name: 'Qwen3 VL 32B', provider: 'Qwen', free: false },
      { id: 'blackboxai/qwen/qwen-vl-max', name: 'Qwen VL Max', provider: 'Qwen', free: false },
      { id: 'blackboxai/qwen/qwen-vl-plus', name: 'Qwen VL Plus', provider: 'Qwen', free: false },
      { id: 'blackboxai/qwen/qwen2.5-vl-72b-instruct', name: 'Qwen2.5 VL 72B', provider: 'Qwen', free: false },
      { id: 'blackboxai/qwen/qwen2.5-vl-32b-instruct', name: 'Qwen2.5 VL 32B', provider: 'Qwen', free: false },
      { id: 'blackboxai/qwen/qwen2.5-vl-7b-instruct:free', name: 'Qwen2.5 VL 7B (Free)', provider: 'Qwen', free: true },
      { id: 'blackboxai/openai/gpt-5-image', name: 'GPT-5 Image', provider: 'OpenAI', free: false },
      { id: 'blackboxai/openai/gpt-5-image-mini', name: 'GPT-5 Image Mini', provider: 'OpenAI', free: false },
      { id: 'blackboxai/google/gemini-2.5-flash-image', name: 'Gemini 2.5 Flash Image', provider: 'Google', free: false },
      { id: 'blackboxai/google/gemini-3-pro-image-preview', name: 'Gemini 3 Pro Image', provider: 'Google', free: false },
      { id: 'blackboxai/mistralai/pixtral-12b', name: 'Pixtral 12B', provider: 'Mistral', free: false },
      { id: 'blackboxai/mistralai/pixtral-large-2411', name: 'Pixtral Large', provider: 'Mistral', free: false },
      { id: 'blackboxai/allenai/molmo-2-8b:free', name: 'Molmo 2 8B (Free)', provider: 'AllenAI', free: true },
    ]
  },
  
  imageEdit: {
    id: 'imageEdit',
    name: 'Image Editing',
    description: 'AI-powered image editing and manipulation',
    icon: 'Edit',
    models: [
      { id: 'blackboxai/nano-banana-pro/edit', name: 'Nano Banana Pro Edit', provider: 'Nano Banana', free: false },
      { id: 'blackboxai/nano-banana/edit', name: 'Nano Banana Edit', provider: 'Nano Banana', free: false },
      { id: 'blackboxai/gemini-3-pro-image-preview/edit', name: 'Gemini 3 Pro Edit', provider: 'Google', free: false },
      { id: 'blackboxai/gemini-25-flash-image/edit', name: 'Gemini 2.5 Flash Edit', provider: 'Google', free: false },
      { id: 'blackboxai/gemini-flash-edit', name: 'Gemini Flash Edit', provider: 'Google', free: false },
      { id: 'blackboxai/gpt-image-1-mini/edit', name: 'GPT Image Mini Edit', provider: 'OpenAI', free: false },
      { id: 'blackboxai/gpt-image-1/edit-image', name: 'GPT Image Edit', provider: 'OpenAI', free: false },
    ]
  }
};

// Get all models in a flat array
export const getAllModels = () => {
  return Object.values(models).flatMap(category => 
    category.models.map(model => ({
      ...model,
      category: category.id,
      categoryName: category.name
    }))
  );
};

// Get models by category
export const getModelsByCategory = (categoryId) => {
  return models[categoryId]?.models || [];
};

// Get model by ID
export const getModelById = (modelId) => {
  return getAllModels().find(m => m.id === modelId);
};

// Get free models
export const getFreeModels = () => {
  return getAllModels().filter(m => m.free);
};

// Get categories
export const getCategories = () => {
  return Object.values(models).map(({ id, name, description, icon }) => ({
    id,
    name,
    description,
    icon
  }));
};
